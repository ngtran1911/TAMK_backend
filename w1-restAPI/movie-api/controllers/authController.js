const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { createUser, findUserByEmail } = require("../models/userModel");

async function register(req, res) {
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;
  //check email and both password, not ther send error
  if (!email || !password) {
    return res.status(400).json({
      error: {
        code: "INVALID_REGISTRATION_DATA",
        message: "Email and password are required",
      },
    });
  }
  // check email if already create or not
  const existedUser = await findUserByEmail(email);
  if (existedUser) {
    return res.status(409).json({
      error: {
        code: "USER_ALREADY_EXISTS",
        message: "User already exists",
      },
    });
  }
  // check the passw - compare the hash not the password
  const passwordHash = await bcrypt.hash(password, 10);

  const user = await createUser(email, passwordHash);

  res.status(201).json(user);
}

async function login(req, res) {
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;

  if (!email || !password) {
    return res.status(400).json({
      error: {
        code: "INVALID_REGISTRATION_DATA",
        message: "Email and password are required",
      },
    });
  }
  const user = await findUserByEmail(email);

  if (!user) {
    return res.status(401).json({
      error: {
        code: "INVALID_CREDENTIALS",
        message: "Invalid credentials",
      },
    });
  }

  const passwordMatches = await bcrypt.compare(password, user.password_hash);

  if (!passwordMatches) {
    return res.status(401).json({
      error: {
        code: "INVALID_CREDENTIALS",
        message: "Invalid credentials",
      },
    });
  }

  // username ans password match so we can create a web token to be used in the session for authorization

  const token = jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN ?? "1h",
    },
  );

  //console.log(token);

  // Return the token to the client for storing and using (until expired in 1h)
  res.json({
    token,
  });
}

module.exports = { register, login };
