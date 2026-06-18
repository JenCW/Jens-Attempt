"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Home, Shield, Users, Building2 } from "lucide-react";

export default function WhoWeServeSection() {
  const statVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: (i: number) => ({
      opacity: 1,
      scale: 1,
      transition: {
        delay: i * 0.1,
        duration: 0.5,
        type: "spring",
        stiffness: 200,
      },
    }),
    hover: {
      scale: 1.1,
      rotate: [0, -2, 2, -2, 0],
      transition: {
        duration: 0.4,
      },
    },
  };

  const clients = [
    {
      value: "40%",
      label: "First-Time Buyers",
      icon: Home,
      image: "/images/context/IMG_6083.webp",
      alt: "First-time homebuyers celebrating their new home",
      description: "3% down programs, down payment assistance, and step-by-step guidance for your first home",
    },
    {
      value: "25%",
      label: "Veterans (VA Loans)",
      icon: Shield,
      image: "/images/hero/IMG_6062.webp",
      alt: "Veterans using VA loan benefits",
      description: "Zero down, no PMI, and competitive rates for those who served our country",
    },
    {
      value: "20%",
      label: "Self-Employed",
      icon: Users,
      image: "/images/trust/IMG_6080.webp",
      alt: "Self-employed professionals getting approved for mortgages",
      description: "Bank statement loans and alternative documentation for entrepreneurs and freelancers",
    },
    {
      value: "15%",
      label: "Investors",
      icon: Building2,
      image: "/images/context/IMG_6096.webp",
      alt: "Real estate investors building portfolios",
      description: "DSCR loans, portfolio financing, and fix-and-flip funding for property investors",
    },
  ];

  return (
    <section className="relative bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950 py-32 overflow-hidden border-y border-metallic-gold">
      <div className="absolute inset-0 -z-10">
        <Image
          src="/images/trust/IMG_6094.webp"
          alt=""
          fill
          className="object-cover opacity-15 grayscale"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/85 via-zinc-900/90 to-zinc-950/85" />
      </div>

      <div className="relative max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <p className="text-primary font-semibold mb-4 tracking-widest uppercase text-sm">
            Who We Serve
          </p>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 uppercase tracking-wide">
            <span className="text-primary">Everyone</span> Gets the Same Premium Experience
          </h2>
          <p className="text-zinc-100 text-xl max-w-3xl mx-auto leading-relaxed">
            From first-time buyers to seasoned investors, every client receives the same level of expertise, speed, and white-glove service.
          </p>
        </div>

        {/* Client Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {clients.map((client, i) => {
            const Icon = client.icon;
            return (
              <motion.div
                key={i}
                className="relative bg-zinc-800/50 border-2 border-metallic-gold rounded-xl overflow-hidden group hover:bg-zinc-800/70 transition-all shadow-lg"
                variants={statVariants}
                initial="hidden"
                whileInView="visible"
                whileHover="hover"
                viewport={{ once: true }}
                custom={i}
              >
                {/* Background Image */}
                <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Image
                    src={client.image}
                    alt={client.alt}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                </div>

                {/* Content */}
                <div className="relative z-10 p-6 text-center">
                  <motion.div
                    whileHover={{ scale: 1.2, rotate: 5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className="mb-4"
                  >
                    <Icon className="w-10 h-10 text-primary mx-auto drop-shadow-sm" />
                  </motion.div>
                  <motion.div
                    className="text-4xl font-bold text-white mb-2"
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 + i * 0.1, type: "spring", stiffness: 200 }}
                  >
                    {client.value}
                  </motion.div>
                  <div className="text-white font-semibold text-lg mb-3">{client.label}</div>
                  <div className="text-zinc-300 text-sm leading-relaxed">{client.description}</div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom Message */}
        <motion.div
          className="mt-12 text-center"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
        >
          <p className="text-zinc-100 text-lg leading-relaxed max-w-3xl mx-auto">
            No matter your situation, loan size, or down payment—you get the same <strong className="text-white">Ferrari-fast closings</strong>, the same <strong className="text-white">transparent pricing</strong>, and the same <strong className="text-white">15-minute response guarantee</strong>. That's what makes us different.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
