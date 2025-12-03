import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "../../firebase/config";

const signUpUser = async (name: string, email: string, password: string) => {
  try {
    // Create user with email and password
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update the display name
    if (user) {
      await updateProfile(user, { displayName: name });
    }

    return { user };
  } catch (err: any) {
    console.log("Signup Error:", err.message);
    return { error: err.message || "Something went wrong." };
  }
};

export default signUpUser;
