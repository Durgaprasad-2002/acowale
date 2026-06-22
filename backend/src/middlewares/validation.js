const Joi = require("joi");

const feedbackSchema = Joi.object({
  category: Joi.string().required(),
  comment: Joi.string().min(3).max(1000).required(),
});

exports.validateFeedback = (req, res, next) => {
  const { error } = feedbackSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }
  next();
};
