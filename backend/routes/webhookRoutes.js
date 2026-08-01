const express = require("express");
const { verifyWebhook, receiveMessage } = require("../controllers/webhookController");

const router = express.Router();

router.get("/", verifyWebhook); // Meta's one-time setup check
router.post("/", receiveMessage); // Meta sends real messages here

module.exports = router;
