import InputField from "../input-field"
import Button from "../button"
import TermsAndConditions from "../register/terms-and-condition"
import CheckAccount from "../check-account"
import { FormEvent, useState } from "react"
import { useRouter } from "next/navigation"
import { setAccessToken } from "@/app/api/lib/api"
import api from "@/app/api/lib/api"

export default function LoginForm(){
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleLogin = async(e : FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try{
      const res = await api.post("/api/user/login/", {username, password});
      setAccessToken(res.data.access);
      alert('Logged in.')
      router.push('/home-page');
    }catch (err){
      console.error(err);
      alert('Login failed.')
    }
  }
    return(
        <form onSubmit={handleLogin}>
          <div className="space-y-6">
            <InputField
            label="Username"
            name="username"
            type="text"
            placeholder="Enter username"
            onChange={(e) => setUsername(e.target.value)}/>
            <InputField
            label="Password"
            name="password"
            type="password"
            placeholder="Enter password"
            onChange={(e) => setPassword(e.target.value)}/>
            <div className="flex items-center">
              <input id="remember-me" name="remember-me" type="checkbox" className="h-4 w-4 shrink-0 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"/>
              <TermsAndConditions/>
            </div>
          </div>

          <div className="mt-12">
            <Button type="submit">Sign in</Button>
          </div>
          <CheckAccount href="/register" linkText="Sign up here">
            Don't have an account?
          </CheckAccount>
        </form>
    )
}