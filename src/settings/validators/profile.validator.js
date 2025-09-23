import Joi from 'joi';

export const profileCompletionSchema = Joi.object({
  phoneNumber: Joi.string()
    .pattern(/^[6-9]\d{9}$/)
    .message('Phone number must be a valid 10-digit Indian mobile number')
    .required(),

  currentAddress: Joi.string()
    .min(5)
    .max(200)
    .message('Current address must be between 5 and 200 characters')
    .required(),

  permanentAddress: Joi.string()
    .min(5)
    .max(200)
    .message('Permanent address must be between 5 and 200 characters')
    .required(),

  // photoidurl: Joi.string()
  //   .uri()
  //   .message('Photo ID must be a valid image URL')
  //   .required(),

  // profilepic: Joi.string()
  //   .uri()
  //   .message('Profile photo must be a valid image URL')
  //   .required()
});

export const profileUpdateSchema = Joi.object({
  phoneNumber: Joi.string()
    .pattern(/^[6-9]\d{9}$/)
    .message('Phone number must be a valid 10-digit Indian mobile number')
    .optional(),

  currentAddress: Joi.string()
    .min(5)
    .max(200)
    .message('Current address must be between 5 and 200 characters')
    .optional(),

  milestonePic: Joi.string()
    .uri()
    .message('Milestone photo must be a valid image URL')
    .optional()
});
