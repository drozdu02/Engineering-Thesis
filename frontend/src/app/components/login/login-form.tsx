'use client'

import { FormEvent, useState } from "react"
import { useRouter } from "next/navigation"
import { setAccessToken } from "@/app/api/lib/api"
import api from "@/app/api/lib/api"
import InputField from "../input-field"
import SecurityButton from "../security/security-button"
import TermsAndConditions from "../register/terms-and-condition"
import CheckAccount from "../check-account"
import CheckboxField from "../check-box-field"
import { Eye, EyeOff } from "lucide-react"
import { toast } from "sonner"



export default function LoginForm() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState(false)

  const router = useRouter()

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!acceptedTerms) {
      toast.error("You must accept the Terms and Conditions to log in.")
      return
    }

    try {
      const res = await api.post("/api/user/login/", { username, password })
      setAccessToken(res.data.access)
      toast.success('Logged in.')
      router.push('/home-page')
    } catch (err) {
      console.error(err)
      toast.error('Login failed.')
    }
  }

  return (
    <form onSubmit={handleLogin} className="max-w-md mx-auto">
      <div className="space-y-6">
        <InputField
          label="Username"
          name="username"
          type="text"
          placeholder="Enter username"
          onChange={(e) => setUsername(e.target.value)}
        />

        <div className="relative">
          <InputField
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter password"
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-[55%] text-gray-400 bg-transparent p-0 focus:outline-none"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>

        <CheckboxField
          id="remember-me"
          name="remember-me"
          checked={acceptedTerms}
          onChange={(e) => setAcceptedTerms(e.target.checked)}
        >
          <TermsAndConditions />
        </CheckboxField>
      </div>

      <div className="mt-12">
        <SecurityButton type="submit">Sign in</SecurityButton>
      </div>

      <CheckAccount href="/register" linkText="Sign up here">
        Don't have an account?
      </CheckAccount>
    </form>
  )
}
