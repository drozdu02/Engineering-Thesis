'use client';

import Button from "../security/security-button";
import TermsAndConditions from "./terms-and-condition";
import CheckAccount from "../check-account"
import InputField from "../input-field";
import CheckboxField from "../check-box-field";
import api from "@/app/api/lib/api";
import { useState } from "react"
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function RegisterForm() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [acceptedTerms, setAcceptedTerms] = useState(false)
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
    if (!acceptedTerms) {
      toast.error("You must accept the Terms and Conditions to register.")
      return
    }

      try{
        const res = await api.post('/api/user/register/', {username, email, password});
        toast.success('Registration successful! Check your email to activate an account.')
        router.push('/login');
      }catch (err : any){
        if (err.response?.data){
          setMessage(JSON.stringify(err.response.data));
        }else{
          toast.error('Registration failed.')
        }
      }finally{
        setLoading(false);
      }
    };



    return(
        <form
        onSubmit={handleRegister}
        >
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
            <CheckboxField
            id="remember-me"
          name="remember-me"
          checked={acceptedTerms}
          onChange={(e) => setAcceptedTerms(e.target.checked)}
            >
              <TermsAndConditions />
            </CheckboxField>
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