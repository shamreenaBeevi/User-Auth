const adminModel=require('../model/adminModel')
const bcrypt=require('bcrypt');
const userModel=require('../model/userModel')

const loadLogin=async(req,res)=>{
    res.render('admin/login')
}

const login=async(req,res)=>{

    try{

    const {email,password}=req.body

    const admin=await adminModel.findOne({email})

  if(!admin) return res.render('/admin/login',{message:'invalid credentials'})

const isMatch=await bcrypt.compare(password,admin.password)

if(!isMatch) return res.render('admin/login',{message:'invalid credentials'})

    req.session.admin=true;
    req.session.user=false;

    res.redirect('/admin/dashboard')

    }catch(error){
       
        res.send(error)

    }
}

const loadDashboard =async(req,res)=>{
     try{

const admin=req.session.admin;
if(!admin)return res.redirect('/admin/login')

        const search = req.query.search || '';


const users = await userModel.find({
    email: { $regex: search, $options: 'i' }
});

users.forEach((user, index) => {
    user.serialNo = index + 1;
});

res.render('admin/dashboard', { users, search });

     }catch(error) {
    console.log(error);
    res.status(500).send('Server error');
}
}

const editUser= async(req,res)=>{
    try{

    const {email,password,id}=req.body

    const existingUser = await userModel.findOne({
    email: email,
    _id: { $ne: id }
});

if (existingUser) {
    const allusers = await userModel.find({});
    return res.render('admin/dashboard', {
        users: allusers,
        message: 'Email already exists'
    });
}

const hashedPassword=await bcrypt.hash(password,10)

    const user=await userModel.findOneAndUpdate({_id:id},{$set:{email,password:hashedPassword}})

const allusers = await userModel.find({});
res.render('admin/dashboard', {
    users: allusers,
    message: 'User updated successfully'
});

    }catch(error){
        console.log(error)
    }
}

const deleteUser= async (req,res)=>{

     try{

const {id}=req.params
const user=await userModel.findOneAndDelete({_id:id})
res.redirect('/admin/dashboard')


}catch(error){

}

}

const addUser=async(req,res)=>{
    try{

   const {email,password}=req.body


   const hashedPassword=await bcrypt.hash(password, 10)

   const newUser=new userModel({
    email,
    password:hashedPassword
   })

   await newUser.save()
   res.redirect('/admin/dashboard')

    }catch(error){
        console.log(error)
    }
}

const logout=async(req,res)=>{
     req.session.destroy((err) => {
        if (err) {
            return res.status(500).send('Logout failed');
        }
        res.clearCookie('connect.sid');
        res.redirect('/admin/login');
    });
}

module.exports={loadLogin,login,loadDashboard,editUser,deleteUser,addUser,logout}