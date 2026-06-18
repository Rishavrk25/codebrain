import validator from 'validator';

export const validate = (data) =>{
  const mandatoryField = ['firstName', 'emailId', 'password'];
  const isAllowed = mandatoryField.every((k)=>Object.keys(data).includes(k)); // This line validates that the user provided all three required fields (firstName, emailId, password) in their request. If any are missing, isAllowed becomes false.
  if (!isAllowed) {
    throw new Error('All required fields must be provided');
  }
  if(!validator.isEmail(data.emailId)){
    throw new Error('Invalid email format');
  }
  if(!validator.isStrongPassword(data.password)){
    throw new Error('Weak password');
  }
}