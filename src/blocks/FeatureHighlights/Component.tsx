import { CreditCard, Headphones, ShieldCheck, Truck } from 'lucide-react'
import React from 'react'

export const FeatureHighlights: React.FC = () => {
    const features = [
        {
            icon: <Truck className="w-5 h-5" />,
            title: 'Free Express Shipping',
            description: 'On orders over $50',
        },
        {
            icon: <ShieldCheck className="w-5 h-5" />,
            title: 'Premium Quality',
            description: 'Exceptional materials',
        },
        {
            icon: <CreditCard className="w-5 h-5" />,
            title: 'Secure Checkout',
            description: 'SSL Encrypted',
        },
        {
            icon: <Headphones className="w-5 h-5" />,
            title: '24/7 Support',
            description: 'Here for you',
        },
    ]

    return (
        <div className="bg-background border-y border-border/40 py-8 lg:py-10">
            <div className="container">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 divide-x-0 lg:divide-x divide-border/40">
                    {features.map((feature, index) => (
                        <div key={index} className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-4 lg:pl-8 first:pl-0 group">
                            <div className="bg-neutral-100 dark:bg-neutral-900 p-3 rounded-md text-foreground group-hover:bg-foreground group-hover:text-background transition-colors duration-300">
                                {feature.icon}
                            </div>
                            <div>
                                <h3 className="font-semibold tracking-tight text-sm uppercase mb-1">{feature.title}</h3>
                                <p className="text-sm text-muted-foreground">{feature.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

