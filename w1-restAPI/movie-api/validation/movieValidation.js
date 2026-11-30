const Joi = require("joi");

//max allowed realesed year
const maxYear = new Date().getFullYear() + 5;

//schema for movie creation
const movieCreateSchema = Joi.object({
  title: Joi.string().trim().min(1).max(255).required(),
  director: Joi.string().trim().min(1).max(255).required(),
  year: Joi.number().integer().min(1888).max(maxYear).required(),
}).unknown(false);

//schema for movie update
const movieUpdateSchema = Joi.object({
  title: Joi.string().trim().min(1).max(255),
  director: Joi.string().trim().min(1).max(255),
  year: Joi.number().integer().min(1888).max(maxYear),
})
  .unknown(false)
  .min(1);

module.exports = { movieCreateSchema, movieUpdateSchema };
