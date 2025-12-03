import { signOut } from "firebase/auth";
import { auth } from "../../firebase/config";

const LogoutUser = async () => {
  try {
    await signOut(auth);
    console.log("User logged out successfully");
    return { success: true };
  } catch (err: any) {
    console.log("Logout Error:", err.message);
    return { error: err.message || "Something went wrong." };
  }
};

export default LogoutUser;
