const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages',success);
  }
});

// Function to send email
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"Bank system" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

async function sendRegistrationEmail(userEmail,name) {
    const subject = "Welcome to Backend of Bank System";
    const text = `Hello ${name},\n\n Thank You for registering at Madara Bank system.
    we're excited to have you on board!\n\n Best Regards,\n The Madara Bank system Team (Solo)`;
    const html = `<p>Hello ${name},</p><p>Thank you for registering at Madara Bank system.
    we're excited to have you on board!</p><p> Best Regards,<br> The Madara Bank system Team (Solo)</p>`; 

    await sendEmail(userEmail,subject,text,html);
}

async function sendTransactionEmail(userEmail, name, amount, toAccount) {
  const subject = 'Transaction Successfull';
  const text = `Hello ${name},\n\n Your transaction of $ ${amount} to account ${toAccount} was successful.\n\nBest regards,\n The Bany system team`;
  const html = `<p>Hello ${name},</p><p> Your transaction of $ ${amount} to account ${toAccount} was successful.</p><p>Best regards,</p><p> The Bany system team</p>`;

  await sendEmail(userEmail,subject,text,html);
}
async function sendTransactionFailureEmail(userEmail,name,amount,toAccount) {
const subject = 'Transaction Failed';
  const text = `Hello ${name},\n\n Your transaction of $ ${amount} to account ${toAccount} was failed.\n\nBest regards,\n The Bany system team`;
  const html = `<p>Hello ${name},</p><p> Your transaction of $ ${amount} to account ${toAccount} was failed.</p><p>Best regards,</p><p> The Bany system team</p>`;

  await sendEmail(userEmail,subject,text,html);
  
}
module.exports = {
    sendRegistrationEmail,
    sendTransactionEmail,
    sendTransactionFailureEmail
};