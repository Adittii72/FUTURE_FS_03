import { signInWithEmailAndPassword, User } from "firebase/auth";
import { auth } from "../../firebase/config";

export type LoginResult =
  | { user: User }
  | { error: string };

const LoginUser = async (
  email: string,
  password: string
): Promise<LoginResult> => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { user: userCredential.user };
  } catch (err: unknown) {

    // Type check WITHOUT using "any"
    if (err instanceof Error) {
      return { error: err.message };
    }

    return { error: "Login failed due to an unknown error." };
  }
};

export default LoginUser;
