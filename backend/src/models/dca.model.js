import mongoose from "mongoose";

const dcaSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    coin: {
        type: String,
        required: true,
        uppercase: true,
        trim: true
    },

    amountInvested: {
        type: Number,
        required: true,
        min: [1, "Investment amount must be greater than 0"],
    },

    priceAtBuy: {
        type: Number,
        required: true,
        min: [0.00000001, "Price must be greater than zero"],
    },

    quantityBought: {
        type: Number,
        required: true,
        min: [0, "Quantity must be zero or greater"]
    },

    currency: {
        type: String,
        required: true,
        uppercase: true,
        trim: true
    },

    date: {
        type: Date,
        required: true
    }

}, { timestamps: true });

export default mongoose.model("DCA", dcaSchema);
