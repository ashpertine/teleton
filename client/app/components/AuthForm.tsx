import { useState } from "react";
import buttonStyle from "./generic/ButtonStyle";
import ErrorMessageBox from "./generic/ErrorMessageBox";
import { NavLink, redirect } from "react-router";
import validator from "validator";

type AuthFormProps = {
  signUp?: boolean
}

export default function AuthForm({ signUp = false }: AuthFormProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string[]>([]);
  const url = signUp ? "/api/auth/signup" : "/api/auth/login";

  const isFormValid = () => {
    const usernameMinLength = 3;
    const usernameMaxLength = 20;
    const passwordMinLength = 8;
    const usernameValid = username.length >= usernameMinLength && username.length <= usernameMaxLength && validator.matches(username, /^\w+$/);
    const passwordValid = password.length >= passwordMinLength;
    const confirmPasswordValid = confirmPassword.length >= passwordMinLength;
    if(signUp) return passwordValid && usernameValid && confirmPasswordValid;
    else return passwordValid && usernameValid;
  }

  const submitAuth = async (event: React.SubmitEvent) => {
    event.preventDefault();
    const response: Response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        username: username,
        password: password,
        ...(signUp ? {confirmPassword} : null)
      })
    });


    if(!response.ok) {
      const body: {message: string[]} = await response.json();
      setErrorMsg(body.message);
    }else {
      console.log("asdf");
      return redirect("/login");
    }
  }

  const isValid = isFormValid();

  return <div className="rounded-sm outline-1 outline-mist-600 shadow-xs bg-mist-800 px-4 py-6 w-[98%] min-w-60 sm:w-70 lg:w-80 xl:w-120 mx-auto sm:mx-0">
    <form method="POST" action={url} onSubmit={submitAuth} className="text-mist-100" onChange={() => setErrorMsg([])}>
      <ErrorMessageBox messages={errorMsg} />
      <div className="flex flex-col gap-2 mb-2">
        <label htmlFor="form-username">Username</label>
        <input type="text" id="form-username" name="username" className="bg-mist-700 rounded-sm p-1 flex-1 focus:outline-1 focus:outline-mist-600" onChange={(event) => setUsername(event.target.value)} placeholder="min. 5 characters" required/>
      </div>
      {signUp ? 
        <div className="flex gap-3 flex-col lg:flex-row">
          <div className="flex flex-col flex-1 min-w-0 gap-2">
            <label htmlFor="form-password" className="block">Password</label>
            <input type="password" id="form-password" name="password" className="bg-mist-700 rounded-sm p-1 min-w-0 focus:outline-1 focus:outline-mist-600" onChange={(event) => setPassword(event.target.value)} required placeholder="min. 8 characters"/>
          </div>
          <div className="flex flex-col flex-1 min-w-0 gap-2">
            <label htmlFor="form-confirm-password" className="block">Confirm Password</label>
            <input type="password" id="form-confirm-password" name="confirmPassword" className="bg-mist-700 rounded-sm p-1 min-w-0 focus:outline-1 focus:outline-mist-600" onChange={(event) => setConfirmPassword(event.target.value)} required/>
          </div>
        </div>
      : <div className="flex flex-col gap-2">
          <label htmlFor="form-password">Password</label>
          <input type="password" id="form-password" name="password" className="bg-mist-700 rounded-sm p-1 flex-1 focus:outline-1 focus:outline-mist-600" onChange={(event) => setPassword(event.target.value)} required placeholder="min 8. characters"/>
        </div>}
      <div className="flex items-center mt-6 flex-wrap gap-2">
       <button
          className={`${buttonStyle} bg-indigo-600 border-indigo-500  disabled:hover:translate-none`} disabled={!isValid}
        >{signUp? "Sign Up" : "Login"}</button>
        <NavLink to={!signUp ? "/signup" : "/login"} className="text-indigo-300 min-w-0">{!signUp ? "Register an account" : "Already have an account? Login"}</NavLink>
      </div>
    </form>
  </div>
}