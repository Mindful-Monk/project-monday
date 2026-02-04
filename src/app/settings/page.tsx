'use client'
import Sidebar from '@/components/Sidebar'
import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Sparkles, Shield, FileText, HelpCircle, Twitter, Youtube, Instagram } from 'lucide-react'
import { useSession } from 'next-auth/react'
import PaymentReceipt from '@/components/PaymentReceipt'
import DeleteAccount from '@/components/settings/DeleteAccount'
import ThemeSwitch from '@/components/settings/ThemeSwitch'
import UserProfile from '@/components/settings/UserProfile'
import HeaderDashboard from '@/components/HeaderDashboard'
import FeaturebaseSupport from '@/components/FeaturebaseSupport'

const SettingsPage = () => {
    const { data: session } = useSession()

    const quickLinks = [
        { icon: Shield, label: 'Privacy Policy', href: '/privacy-policy' },
        { icon: FileText, label: 'Terms & Conditions', href: '/terms&conditions' },
        { icon: FileText, label: 'Refund Policy', href: '/refund-policy' },
        { icon: HelpCircle, label: 'Help Center', href: 'https://help.neamx.com/' },
    ]


    return (
        <div className='relative'>
            {/* <FeaturebaseSupport /> */}
            <Sidebar>
                <div className='relative min-h-screen '>
                    {/* Header */}
                    <HeaderDashboard />

                    {/* Page Title */}
                    <div className="text-center my-12">
                        <h1 className='text-3xl mt-5 md:text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 dark:from-white dark:via-blue-100 dark:to-purple-100 bg-clip-text text-transparent mb-4'>
                            Settings
                        </h1>
                        <p className="md:text-lg text-sm text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                            Manage your account settings and preferences
                        </p>
                    </div>

                    {/* User Profile */}
                    <div className='my-10'>
                        <UserProfile />
                    </div>

                    {/* Main Settings Sections */}
                    <div className='flex flex-col mt-10 justify-center max-w-4xl mx-auto px-4 sm:px-6'>
                        {/* Account Settings Card */}
                        <div className='mb-6'>
                            <h2 className='text-lg font-semibold text-gray-900 dark:text-white mb-4 px-2'>
                                Account Settings
                            </h2>
                            <div className='space-y-4'>
                                <PaymentReceipt />
                                {/* <ThemeSwitch /> */}
                                <DeleteAccount />
                            </div>
                        </div>

                        {/* Quick Links Section */}
                        <div className='mb-6 mt-12'>
                            <h2 className='text-lg font-semibold text-gray-900 dark:text-white mb-4 px-2'>
                                Resources & Support
                            </h2>
                            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                                {quickLinks.map((link) => (
                                    <Link
                                        key={link.label}
                                        href={link.href}
                                        className='group flex items-center gap-3 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-400 transition-all duration-200 hover:shadow-md'
                                    >
                                        <div className='p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg group-hover:bg-blue-100 dark:group-hover:bg-blue-900/30 transition-colors'>
                                            <link.icon className='w-5 h-5 text-blue-600 dark:text-blue-400' />
                                        </div>
                                        <span className='text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-blue-600 dark:group-hover:text-blue-400'>
                                            {link.label}
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* Contact & Social Section */}
                        <div className='mb-12 flex mt-8 gap-4 justify-center'>
                            <a
                                href="https://youtube.com/@neamxai"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group w-12 h-12 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-900/20 hover:border-red-300 dark:hover:border-red-700 transition-all duration-300 hover:scale-110"
                                aria-label="Follow us on YouTube"
                            >
                                <Youtube className="w-6 h-6 text-gray-600 dark:text-gray-400 group-hover:text-red-600 dark:group-hover:text-red-400" />
                            </a>
                            <a
                                href="https://instagram.com/neamx.ai"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group w-12 h-12 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl flex items-center justify-center hover:bg-pink-50 dark:hover:bg-pink-900/20 hover:border-pink-300 dark:hover:border-pink-700 transition-all duration-300 hover:scale-110"
                                aria-label="Follow us on Instagram"
                            >
                                <Instagram className="w-6 h-6 text-gray-600 dark:text-gray-400 group-hover:text-pink-600 dark:group-hover:text-pink-400" />
                            </a>
                            <a
                                href="https://twitter.com/neamxai"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group w-12 h-12 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl flex items-center justify-center hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-300 hover:scale-110"
                                aria-label="Follow us on Twitter"
                            >
                                <Twitter className="w-6 h-6 text-gray-600 dark:text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400" />
                            </a>
                        </div>

                        {/* Footer */}
                        <div className='text-center pb-8 pt-6 border-t border-gray-200 dark:border-gray-800'>
                            <p className='text-xs text-gray-500 dark:text-gray-500'>
                                © 2025 NeamX. All rights reserved.
                            </p>
                        </div>
                    </div>
                </div>
            </Sidebar>
        </div>
    )
}

export default SettingsPage