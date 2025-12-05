"use client";
import Image from "next/image";
import LoginForm from "../components/login/login-form";
export default function Login(){
    return (
        <div className="flex flex-col justify-center sm:h-screen p-4">
          <div className="max-w-md w-full mx-auto border border-gray-300 rounded-2xl p-8">
            <div className="text-center mb-12">
              <a href="javascript:void(0)">
                <Image src="/forestock-logo.png" height={600} width={600} alt='logo' className='inline-block' priority/>
              </a>
            </div>
            <LoginForm/>
          </div>
        </div>
    )
}