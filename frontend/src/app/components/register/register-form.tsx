'use client';
import Button from "../button";
import TermsAndConditions from "./terms-and-condition";
import CheckAccount from "../check-account"
import InputField from "../input-field";
import CheckBoxField from "./check-box-field"
import api from "@/app/api/lib/api";
import { useState } from "react"
import { useRouter } from "next/navigation";

export default function RegisterForm() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('')
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const router = useRouter();

    const handleRegister = async(e : React.FormEvent) =>{
      e.preventDefault();
      setLoading(true);
      setMessage('');

      if (password !== confirmPassword){
        setError('Passwords must be the same.')
        return;
      }

      try{
        const res = await api.post('/api/user/register/', {username, email, password});
        setMessage('Registration successful! Check your email to activate an account.')
        router.push('/login');
      }catch (err : any){
        if (err.response?.data){
          setMessage(JSON.stringify(err.response.data));
        }else{
          setMessage('Registration failed.')
        }
      }finally{
        setLoading(false);
      }
    };



    return(
        <form onSubmit={handleRegister}>
          <div className="space-y-6">
            <InputField
            label="Email"
            name="email"
            type="email"
            placeholder="Enter email"
            onChange={(e) => setEmail(e.target.value)}/>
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
            <InputField
            label="Confirm password"
            name="cpassword"
            type="password"
            placeholder="Confirm password"
            onChange={(e) => setConfirmPassword(e.target.value)}/>
            <CheckBoxField id="remember-me" name="remember-me">
              <TermsAndConditions />
            </CheckBoxField>
          </div>

          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
          {message && <p className="text-green-600 text-sm mt-2">{message}</p>}

          <div className="mt-12">
            <Button type="submit">Sign up</Button>
          </div>
          <CheckAccount href="/login" linkText="Sign in here">
            Already have an account?
          </CheckAccount>
        </form>
    )
}