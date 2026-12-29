//Env file require
if(process.env.NODE_ENV != "production") {
    require('dotenv').config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("../MajorProject/models/listing");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate"); //Ejs import after npm i ejs-mate
// const wrapAsync = require("./utils/wrapAsync.js"); // Async require
const ExpressError = require("./utils/ExpressError.js"); //ExpressError require
// const {listingSchema, reviewSchema} = require("./schema.js"); // Schema validation require
// const Review = require("./models/review.js"); // Reviews import files
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");

const User = require("./models/user.js");
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");


// const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
const dbUrl = process.env.ATLASDB_URL;

main().then(() => {
    console.log("connected to DB");
}).catch((err) => {
    console.log(err);
});

async function main() {
  await mongoose.connect(dbUrl);
  // use `await mongoose.connect('mongodb://user:password@127.0.0.1:27017/test');` if your database has auth enabled
}

app.set("view engine", "ejs");
app.set("views" , path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine("ejs",ejsMate); //ejsMate import code
app.use(express.static(path.join(__dirname,"/public")));

//Mongodb connect session store 
const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto:{
        secret: process.env.SECRET,
    },
    touchAfter: 24 * 3600, // Lazy update for 1 day calculate one day = 24 hrs and 3600 milli sec in one day
});

store.on("error", (err) => {
    console.log("ERROR in MONGO SESSION STORE",err);
});

const sessionOptions = {
    store,
    secret:process.env.SECRET,
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        maxAge:7 * 24 * 60 * 60 * 1000,
        httpOnly:true,
    },
};   // It is code for cookie session to see a date of expirery till 7 days with 7 * 24 * 60 * 60 * 1000 formula and to avoid cross-scripting attacks to prevent we use httpOnly as true

// app.get("/" , (req,res) => {
//     res.send("Hi, I am root");
// });

app.use(session(sessionOptions));
app.use(flash()); // always import the flash before importing the flash never after it

//Passport usage for auth
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
});

//Demo User
// app.get("/demouser",async (req,res) => {
//     let fakeUser = new User({
//         email:"student@gmail.com",
//         username:"delta-student"
//     });
//     let registeredUser = await User.register(fakeUser,"helloworld");
//     res.send(registeredUser);
// });

app.use("/listings",listingRouter); //Routes import listing
app.use("/listings/:id/reviews",reviewRouter); //Routes import reviews
app.use("/",userRouter); //Routes import userRoute

// app.get("/testlisting" ,async(req,res) => {
//     let sampleListing = new Listing({
//         title: "My New Villa",
//         description: "By the beach",
//         price: 1200,
//         location: "Calangute , Goa",
//         country: "India",
//     });
//     await sampleListing.save();
//     console.log("sample was saved");
//     res.send("sucessfull testing");
// });

app.all("/{*splat}",(req,res,next) => {
    next(new ExpressError(404,"Page Not Found!"));
});

//Middleware Defenation
app.use((err,req,res,next) => {
    let {statusCode = 500,message = "Something went wrong!"} =err;
    res.status(statusCode).render("error.ejs",{message});
    // res.status(statusCode).send(message);
});

app.listen(8080, () => {
    console.log("server is listening in port 8080");
});