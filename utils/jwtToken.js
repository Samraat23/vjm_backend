// Creating Token and Saving in Cookies
const sendEmployeeToken = (employee, statusCode, res) => {
  const token = employee.getJWTToken();

  // Options for Cookies
  const options = {
    httpOnly: true,
    expires: new Date(
      Date.now() + process.env.COOKIE_EXPIRE * 24 * 60 * 60 * 1000
    ),
  };

  employee = {
    ...employee?.toObject(),
    token,
  };

  res.status(statusCode).cookie("token", token, options).json({
    success: true,
    employee,
  });
};

const sendUserToken = (user, statusCode, res, message = "Success") => {
  const token = user.getJWTToken();

  console.log("Token value jwtTOken is:", token);
  // Options for Cookies
  const options = {
    httpOnly: true,
    expires: new Date(
      Date.now() + process.env.USER_COOKIE_EXPIRE * 24 * 60 * 60 * 1000
    ),
  };

  user = {
    ...user?.toObject(),
    accessToken: token,
  };

  console.log("The user Value is in the jwtToken ", user);
  res.status(statusCode).cookie("accessToken", token, options).json({
    success: true,
    user,
    message: message,
  });
};

module.exports = { sendEmployeeToken, sendUserToken };
