const { error } = require('../utils/response');

function validate(schema, property = 'body') {
  return (req, res, next) => {
    const { error: validationError, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (validationError) {
      const errors = validationError.details.map((detail) => detail.message);
      return error(res, 'Validation failed', 400, errors);
    }

    req[property] = value;
    next();
  };
}

module.exports = { validate };
