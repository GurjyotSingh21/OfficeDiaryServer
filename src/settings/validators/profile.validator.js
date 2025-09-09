import Joi from 'joi';

export const profileUpdateSchema = Joi.object({
  phoneNumber: Joi.string()
    .pattern(/^[0-9]{10}$/)
    .message('Phone number must be 10 digits')
    .optional(),

  profilePic: Joi.string()
    .uri()
    .message('Profile picture must be a valid URL')
    .optional()
});
