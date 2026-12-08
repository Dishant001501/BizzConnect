const mongoose = require("mongoose");
const problemSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 180,

    },

    description: {
        type: String,
        required: true,
        trim: true,
        maxlength: 2000,
    },

    category: {
        type: String,
        required: true,
        trim: true,
        enum: ["B2B Services",
            "Fintech & Credit",
            "Logistics & Supply",
            "Agritech & Rural",
            "Healthcare",
            "EV & Climate",
            "Other Sectors"

        ],


    },

    region: {
        type: String,
        required: false,
        trim: true,
        maxlength: 100,
        default: "Not Specified",
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,

    },

    likedBy: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",


        }
    ],

    likesCount:{
        type: Number,
        default:0,
        min:0,


    },

       isActive: {
        type: Boolean,
        default: true,
    },

}, {
    timestamps: true,
});
const Problem = mongoose.model("Problem", problemSchema);
module.exports = Problem;