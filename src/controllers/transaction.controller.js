const transactionModel = require('../Models/transaction.model');
const ledgerModel = require('../Models/ledger.model');
const emailService = require('../services/email.service');
const accountModel = require('../Models/account.model')
const mongoose = require('mongoose');
/**
 * -Create a new transaction 
 * the 10 step transfer flow:
 *   1. validate request
 *   2.validate idempotency key 
 *   3.check account status 
 *   4.derive sender balance from ledger 
 *   5.create transaction (pending) 
 *   6.create debit ledger entry  
 *   7.create credit ledger entry   
 *   8.mark transaction completed 
 *   9.commit mongodb session
 *   10.send email notification 
 */


async function createTransaction (req,res){
    
    //1.validate request
    const {fromAccount, toAccount, amount, idempotencyKey} = req.body

    if(!fromAccount || !toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message:"FromAccount , toAccount , amount and idempotencyKey are required"
        })
    }

    const fromUserAccount = await accountModel.findOne({
        _id: fromAccount,
    })
    
     const toUserAccount = await accountModel.findOne({
        _id: toAccount,
    })

    if(!fromUserAccount || !toUserAccount){
        return res.status(400).json({
            message:"Invalid fromAccount or toAccount"
        })
    }

  //2. validate idempotencyKey

  const isTransactionAlreadyExists = await transactionModel.findOne({
    idempotencyKey:idempotencyKey
  })

  if(isTransactionAlreadyExists){
    if(isTransactionAlreadyExists.status === "COMPLETED"){
        return res.status(200).json({
            message:"Transaction already processed",
            transaction:isTransactionAlreadyExists
        })
    }

    if(isTransactionAlreadyExists.status === "PENDING") {
       return res.status(200).json({
            message:"transaction is still processing"
        })
    }
     
    if(isTransactionAlreadyExists.status === "FAILED") {
       return res.status(500).json({
            message:"transaction processing failed , try again"
        })
    }

    if(isTransactionAlreadyExists.status === "REVERSED") {
      return  res.status(500).json({
            message:"transaction was reversed, please retry"
        })
    }
  }
    //3.check account status
      if(fromUserAccount.status !== "ACTIVE" || toUserAccount.status !== "ACTIVE"){
        return res.status(400).json({
            message:"Both fromAccount and toAccount must be ACTIVE to process transaction"
        })
      }

    // 4. derive sender balance from ledger

    const balance = await fromUserAccount.getBalance()
    if(balance < amount){
        return res.status(400).json({
            message:`Insufficient balance. Current balance is ${balance}, Requested amount is ${amount}`
        })
    }

    let transaction;
    try{
   // 5.create transaction (PENDING)
       const session = await mongoose.startSession()
       session.startTransaction()
        transaction = (await transactionModel.create([{
        fromAccount,
        toAccount,
        amount,
        idempotencyKey,
        status:"PENDING"
       }],{session})) [ 0 ]

    //    6.create debit ledger entry
      const debitLedgerEntry = await ledgerModel.create([{
        account:fromAccount,
        amount: amount,
        transaction: transaction._id,
        type:"DEBIT"
      }],{session})

      await (()=>{
        return new Promise((resolve) => setTimeout(resolve,15 *1000))
      }) ()
  
    //   7.create credit ledger entry

     const creditLedgerEntry = await ledgerModel.create([{
        account:toAccount,
        amount: amount,
        transaction: transaction._id,
        type:"CREDIT"
      }],{session})

//    8.mark transaction completed 
 
     await transactionModel.findOneAndUpdate(
        {_id: transaction._id},
        {status :"COMPLETED"},
        {session}
     )

//    9.commit mongodb session
      await session.commitTransaction()
      session.endSession()
    } catch(err){
        return res.status(400).json({
          message:"Transaction is pending due to some issue, please  try after some time"
        })
    }
   //10.send email notification
     await emailService.sendTransactionEmail(req.user.email, req.user.name, amount, toAccount)

     return res.status(201).json({
        message:"transaction completed successfully",
        transaction: transaction
     })

}


async function createInitialFundsTransaction(req,res) {
    const {toAccount, amount, idempotencyKey} = req.body
     if( !toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message:" toAccount , amount and idempotencyKey are required"
        })
    }


  const toUserAccount = await accountModel.findOne({
        _id: toAccount,
    })

     if(!toUserAccount){
        return res.status(400).json({
            message:"Invalid toAccount"
        })
    }

    const fromUserAccount = await accountModel.findOne({
        user:req.user._id
    })

    if(!fromUserAccount){
        return res.status(400).json({
            message:"System user account not found"
        })
    }

     const session = await mongoose.startSession()
       session.startTransaction()
       const transaction = new transactionModel({
        fromAccount:fromUserAccount._id,
        toAccount,
        amount,
        idempotencyKey,
        status:"PENDING"
       })

    //    6.create debit ledger entry
      const debitLedgerEntry = await ledgerModel.create([{
        account:fromUserAccount._id,
        amount: amount,
        transaction: transaction._id,
        type:"DEBIT"
      }],{session})
  
    //   7.create credit ledger entry

     const creditLedgerEntry = await ledgerModel.create([{
        account:toAccount,
        amount: amount,
        transaction: transaction._id,
        type:"CREDIT"
      }],{session})

//    8.mark transaction completed 
 
      transaction.status = "COMPLETED"
      await transaction.save({session})

//    9.commit mongodb session
      await session.commitTransaction()
      session.endSession()

    return res.status(201).json({
        message:"Initial funds transaction completed successfully",
        transaction: transaction
    })

}

module.exports = {
    createTransaction,
    createInitialFundsTransaction
}