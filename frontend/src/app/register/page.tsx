import Image from 'next/image';
import RegisterForm from '../components/register/register-form';
export default function Register() {
    return(
        <div className="flex flex-col justify-center sm:h-screen p-4">
          <div className="max-w-md w-full mx-auto border border-gray-300 rounded-2xl p-8">
            <div className="text-center mb-12">
              <a href="javascript:void(0)">
                <Image src="/forestock-logo.png" height={600} width={600} alt='logo' className='inline-block' priority/>
              </a>
            </div>
            <RegisterForm/>
          </div>
        </div>
    )

}
