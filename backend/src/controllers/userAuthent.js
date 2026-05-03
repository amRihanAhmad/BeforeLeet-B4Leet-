const redisClient = require("../config/redis");
const User = require("../models/user");
const PasswordReset = require("../models/passwordReset");
const validate = require('../utils/validator');
const bcrypt = require("bcrypt");
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const Submission = require("../models/submission");


const register = async (req,res)=>{
    
    try{
        // validate the data;

      validate(req.body); 
      const {firstName, emailId, password}  = req.body;

      req.body.password = await bcrypt.hash(password, 10);
      req.body.role = 'user'
    //
    
     const user =  await User.create(req.body);
     const token =  jwt.sign({_id:user._id , emailId:emailId, role:'user'},process.env.JWT_KEY,{expiresIn: 60*60});
     const reply = {
        firstName: user.firstName,
        emailId: user.emailId,
        _id: user._id,
        role:user.role,
    }
    
     res.cookie('token',token,{maxAge: 60*60*1000});
     res.status(201).json({
        user:reply,
        message:"Loggin Successfully"
    })
    }
    catch(err){
        res.status(400).send("Error: "+err);
    }
}


const login = async (req,res)=>{

    try{
        const {emailId, password} = req.body;

        if(!emailId)
            throw new Error("Invalid Credentials");
        if(!password)
            throw new Error("Invalid Credentials");

        const user = await User.findOne({emailId});

        const match = await bcrypt.compare(password,user.password);

        if(!match)
            throw new Error("Invalid Credentials");

        const reply = {
            firstName: user.firstName,
            emailId: user.emailId,
            _id: user._id,
            role:user.role,
        }

        const token =  jwt.sign({_id:user._id , emailId:emailId, role:user.role},process.env.JWT_KEY,{expiresIn: 60*60});
        res.cookie('token',token,{maxAge: 60*60*1000});
        res.status(201).json({
            user:reply,
            message:"Loggin Successfully"
        })
    }
    catch(err){
        res.status(401).send("Error: "+err);
    }
}


// logOut feature

const logout = async(req,res)=>{

    try{
        const {token} = req.cookies;
        const payload = jwt.decode(token);


        await redisClient.set(`token:${token}`,'Blocked');
        await redisClient.expireAt(`token:${token}`,payload.exp);
    //    Token add kar dung Redis ke blockList
    //    Cookies ko clear kar dena.....

    res.cookie("token",null,{expires: new Date(Date.now())});
    res.send("Logged Out Succesfully");

    }
    catch(err){
       res.status(503).send("Error: "+err);
    }
}


const adminRegister = async(req,res)=>{
    try{
        // validate the data;
    //   if(req.result.role!='admin')
    //     throw new Error("Invalid Credentials");  
      validate(req.body); 
      const {firstName, emailId, password}  = req.body;

      req.body.password = await bcrypt.hash(password, 10);
    //
    
     const user =  await User.create(req.body);
     const token =  jwt.sign({_id:user._id , emailId:emailId, role:user.role},process.env.JWT_KEY,{expiresIn: 60*60});
     res.cookie('token',token,{maxAge: 60*60*1000});
     res.status(201).send("User Registered Successfully");
    }
    catch(err){
        res.status(400).send("Error: "+err);
    }
}

const deleteProfile = async(req,res)=>{
  
    try{
       const userId = req.result._id;
      
    // userSchema delete
    await User.findByIdAndDelete(userId);

    // Submission se bhi delete karo...
    
    // await Submission.deleteMany({userId});
    
    res.status(200).send("Deleted Successfully");

    }
    catch(err){
      
        res.status(500).send("Internal Server Error");
    }
}


// Forgot Password - Generate reset token
const forgotPassword = async (req, res) => {
    try {
        const { emailId } = req.body;

        if (!emailId) {
            return res.status(400).json({ message: "Email is required" });
        }

        const user = await User.findOne({ emailId: emailId.toLowerCase() });

        if (!user) {
            // Don't reveal if email exists or not for security
            return res.status(200).json({
                message: "If an account with that email exists, a reset code has been generated"
            });
        }

        // Delete any existing reset tokens for this user
        await PasswordReset.deleteMany({ userId: user._id });

        // Generate a 6-digit code
        const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
        const hashedCode = crypto.createHash('sha256').update(resetCode).digest('hex');

        // Save reset token
        await PasswordReset.create({
            userId: user._id,
            token: hashedCode,
            expiresAt: new Date(Date.now() + 15 * 60 * 1000) // 15 minutes
        });

        // In production, send email here
        // For now, we'll return the code (REMOVE IN PRODUCTION)
        console.log(`Password reset code for ${emailId}: ${resetCode}`);

        res.status(200).json({
            message: "If an account with that email exists, a reset code has been generated",
            // DEVELOPMENT ONLY - Remove in production
            resetCode: process.env.NODE_ENV === 'development' ? resetCode : undefined
        });

    } catch (err) {
        console.error('Forgot password error:', err);
        res.status(500).json({ message: "Server error" });
    }
};

// Verify reset code
const verifyResetCode = async (req, res) => {
    try {
        const { emailId, code } = req.body;

        if (!emailId || !code) {
            return res.status(400).json({ message: "Email and code are required" });
        }

        const user = await User.findOne({ emailId: emailId.toLowerCase() });
        if (!user) {
            return res.status(400).json({ message: "Invalid or expired code" });
        }

        const hashedCode = crypto.createHash('sha256').update(code).digest('hex');

        const resetToken = await PasswordReset.findOne({
            userId: user._id,
            token: hashedCode,
            used: false,
            expiresAt: { $gt: new Date() }
        });

        if (!resetToken) {
            return res.status(400).json({ message: "Invalid or expired code" });
        }

        // Generate a temporary token for password reset
        const tempToken = jwt.sign(
            { userId: user._id, resetId: resetToken._id },
            process.env.JWT_KEY,
            { expiresIn: '10m' }
        );

        res.status(200).json({
            message: "Code verified successfully",
            tempToken
        });

    } catch (err) {
        console.error('Verify code error:', err);
        res.status(500).json({ message: "Server error" });
    }
};

// Reset Password
const resetPassword = async (req, res) => {
    try {
        const { tempToken, newPassword } = req.body;

        if (!tempToken || !newPassword) {
            return res.status(400).json({ message: "Token and new password are required" });
        }

        // Validate password strength
        const validator = require('validator');
        if (!validator.isStrongPassword(newPassword)) {
            return res.status(400).json({
                message: "Weak Password - must contain uppercase, lowercase, number, and special character"
            });
        }

        // Verify temp token
        let decoded;
        try {
            decoded = jwt.verify(tempToken, process.env.JWT_KEY);
        } catch (err) {
            return res.status(400).json({ message: "Invalid or expired token" });
        }

        // Mark reset token as used
        const resetToken = await PasswordReset.findByIdAndUpdate(
            decoded.resetId,
            { used: true }
        );

        if (!resetToken) {
            return res.status(400).json({ message: "Invalid reset request" });
        }

        // Hash new password and update user
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await User.findByIdAndUpdate(decoded.userId, { password: hashedPassword });

        // Cleanup - delete all reset tokens for this user
        await PasswordReset.deleteMany({ userId: decoded.userId });

        res.status(200).json({ message: "Password reset successfully" });

    } catch (err) {
        console.error('Reset password error:', err);
        res.status(500).json({ message: "Server error" });
    }
};

module.exports = { register, login, logout, adminRegister, deleteProfile, forgotPassword, verifyResetCode, resetPassword };