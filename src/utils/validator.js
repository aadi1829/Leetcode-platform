import validator from 'validator';

export const validate = (data) => {
  const mandatoryFields = ['firstName', 'emailID', 'password'];

  const isAllowed = mandatoryFields.every((field) => Object.keys(data).includes(field));
  if (!isAllowed) {
    throw new Error('Missing mandatory fields');
  }

  if (!validator.isEmail(data.emailID)) {
    throw new Error('Invalid email format');
  }
  
  if(!validator.isStrongPassword(data.password,{
    minLength:8,
    minLowercase:1,
    minUppercase:1,
    minNumbers:1,
    minSymbols:0
  })){
    throw new Error('Password is not strong enough');
  }
}