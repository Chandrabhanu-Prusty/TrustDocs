import supabase from "../config/supabase.js";

export const SignUp = async (req, res) => {
  const { email, password, name } = req.body;

  // 1️⃣ Create auth user
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    return res.status(400).json({ error: error.message });
  }

  const user = data.user;

  // 2️⃣ Insert into profiles table
  const { error: profileError } = await supabase.from("profiles").insert([
    {
      id: user.id,
      email: user.email,
      name: name,
    },
  ]);

  if (profileError) {
    return res.status(400).json({
      error: "User created but profile failed",
      details: profileError.message,
    });
  }

  // 3️⃣ Success response
  res.status(201).json({
    message: "Signup successful. Please verify your email.",
    user: {
      id: user.id,
      email: user.email,
      name: name,
    },
  });
};

export const SignIn = async (req, res) => {
  const { email, password } = req.body;

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return res.status(401).json({ error: error.message });
  }

  res.json({
    message: "Login successful",
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
    user: data.user,
  });
};

export const getAllUsers = async (req, res) => {
  const { data, error } = await supabase.auth.admin.listUsers();

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.json(data);
};
