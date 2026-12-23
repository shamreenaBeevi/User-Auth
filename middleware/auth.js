const checkSession=(req,res,next)=>{
    if(req.session.user){
        next()
    }else{
        res.redirect('/users/login')
    }
}

const isLogin=(req,res,next)=>{
    if(req.session.user){
        res.redirect('/users/home')
    }else{
        next()
    }
}
module.exports={checkSession,isLogin};