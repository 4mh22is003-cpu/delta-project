const express = require("express");
const router = express.Router({mergeParams:true}); //Mergeparams : true must be written because to pass any remaining values to next file
const wrapAsync = require("../utils/wrapAsync.js"); // Async require
const ExpressError = require("../utils/ExpressError.js"); //ExpressError require
const {listingSchema, reviewSchema} = require("../schema.js"); // Schema validation require
const Review = require("../models/review.js"); // Reviews import files
const Listing = require("../models/listing.js");
const {validateReview, isLoggedIn,isReviewAuthor} = require("../middleware.js");
const reviewController = require("../controllers/reviews.js");

//Reviews Route
//Post route for reviews
router.post("/",isLoggedIn,validateReview,wrapAsync(reviewController.createReview)
);

//Delete Review Route
router.delete("/:reviewId",isLoggedIn,isReviewAuthor,wrapAsync(reviewController.destroyReview)
);

module.exports = router;