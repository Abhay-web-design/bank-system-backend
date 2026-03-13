const userModel = require('../Models/user.model');
const jwt = require('jsonwebtoken')
const emailservice = require('../services/email.service')
const tokenBlacklistModel = require('../Models/blacklist.model')

async function userRegisterController(req,res){
    const {email,password,name} = req.body;
    
    const isExists = await userModel.findOne({
        email:email
    })

    if(isExists){
        return res.status(422).json({
            message:"User already exists with email",
            status:"failed"
        })
    }

    const user = await userModel.create({
        email,password,name
    })
    
    const token = jwt.sign({userId:user._id},process.env.JWT_SECERT,{ expiresIn:"2d"})

    res.cookie("token",token)

    res.status(201).json({
        user:{
            _id: user._id,
            email: user.email,
            name: user.name
        },
        token
    })

    await emailservice.sendRegistrationEmail(user.email,user.name)
}


async function userLoginController(req,res) {
    const {email,password} =req.body

    const user = await userModel.findOne({email}).select("+password")

    if(!user){
        return res.status(401).json({
            message:"Email or password is invalid"
        })
    }


    const isValidPassword = await user.comparePassword(password)
    if(!isValidPassword){
        return res.status(401).json({
            message:"Emai or password is invalid"
        })
    }

     const token = jwt.sign({userId:user._id},process.env.JWT_SECERT,{ expiresIn:"2d"})

    res.cookie("token",token)

    res.status(200).json({
        user:{
            _id: user._id,
            email: user.email,
            name: user.name
        },
        token
    })

}

async function userLogoutController(req,res) {
     const token = req.cookies.token || req.headers.authorization?.split(" ")[1]

    if(!token){
        return res.status(400).json({
            message:"user already logout"
        })
    }
    
    res.cookie("token","")

    await tokenBlacklistModel.create({
        token:token
    })
    res.status(200).json({
        message:"user logout successfully"
    })


}


module.exports = {
    userRegisterController,
    userLoginController,
    userLogoutController
}