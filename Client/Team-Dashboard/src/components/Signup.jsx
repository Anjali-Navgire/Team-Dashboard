import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';



const Signup = () => {

    let [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "" });
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    }
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const res = await axios.post("https://team-dashboard1.onrender.com/api/auth/signup", form);


            alert("Signup successful!");
            navigate("/home");

        } catch (error) {
            console.error("Signup error:", error);
            alert("Signup failed. Please try again.");
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">

            <div className="w-full max-w-5xl bg-white rounded-2xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
                {/*Image */}
                <div className="hidden md:block">
                    <img
                        src="https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80"
                        alt="Signup side"
                        className="w-full h-full object-cover"
                    />
                </div>
                
                <div className="p-8 md:p-12">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-3xl font-semibold text-gray-800">Sign up</h2>

                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label htmlFor="firstName" className="text-sm text-gray-600">First Name</label>
                                <input
                                    id="firstName"
                                    name="firstName"
                                    value={form.firstName}
                                    onChange={handleChange}
                                    required
                                    className="mt-1 block w-full border border-gray-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
                                    placeholder="Your first name"
                                />
                            </div>

                            <div>
                                <label htmlFor="lastName" className="text-sm text-gray-600">Last Name</label>
                                <input
                                    id="lastName"
                                    name="lastName"
                                    value={form.lastName}
                                    onChange={handleChange}
                                    required
                                    className="mt-1 block w-full border border-gray-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
                                    placeholder="Your last name"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="email" className="text-sm text-gray-600">Email</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                value={form.email}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full border border-gray-200 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
                                placeholder="Your email"
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className="text-sm text-gray-600">Password</label>
                            <div className="mt-1 relative">
                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    value={form.password}
                                    onChange={handleChange}
                                    required
                                    className="block w-full border border-gray-200 rounded-md px-3 py-2 pr-28 focus:outline-none focus:ring-2 focus:ring-blue-200"
                                    placeholder="Password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(prev => !prev)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-600 bg-gray-50 px-3 py-1 rounded"
                                    aria-pressed={showPassword}
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>

                        <button
              type="submit"
              className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition-colors"
            >
              Create an account
            </button>
                    </form>

                    <p className="mt-6 text-center text-gray-500">
                        Already have an account?{" "}
                        <Link to="/login" className="text-blue-500 underline">Log in</Link>
                    </p>
                </div>
            </div>
        </div >
    );
};
export default Signup
