// src/pages/About.jsx
import React from "react";

const About = () => {
  return (
    <section className="pt-20 pb-16 lg:pt-[120px] lg:pb-[90px] bg-white dark:bg-gray-900 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-extrabold text-gray-800 dark:text-white mb-6">
            About <span className="text-blue-600 dark:text-blue-400">Child Finder Hub</span>
          </h2>
          <p className="text-lg text-gray-700 dark:text-gray-300 mb-6 leading-relaxed">
            <strong>Child Finder Hub</strong> is a compassionate digital platform created to help reunite lost children with their families and connect caring individuals with opportunities to support. Our mission is to protect, report, and respond—with humanity and speed.
          </p>
          <p className="text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            Whether you’ve lost a child or found one in need, <strong>Child Finder Hub</strong> provides a trusted space to report, share, and communicate. Every report is verified, securely stored, and forwarded to the appropriate authorities and child care agencies. Through real-time alerts, community sharing, and verified contacts, we aim to bridge the gap between loss and reunion.
          </p>
          <p className="text-base text-gray-600 dark:text-gray-400 mt-4 leading-relaxed">
            Our platform also supports adoption agencies, law enforcement, and NGOs working to protect children. With built-in donation functionality, generous contributors can directly support child welfare and rehabilitation efforts across the country.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <div
              key={index}
              className="rounded-xl p-6 bg-gray-50 dark:bg-gray-800 shadow hover:shadow-xl transition-all duration-300 border border-gray-200 dark:border-gray-700"
            >
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const features = [
  {
    icon: "📢",
    title: "Lost Child Reports",
    description:
      "Parents can instantly report missing children with photos, last seen details, and contact info.",
  },
  {
    icon: "🧒",
    title: "Found Child Reports",
    description:
      "Citizens who find a lost child can submit a report to help identify and reconnect them with families.",
  },
  {
    icon: "📡",
    title: "Live Alert System",
    description:
      "Real-time notifications to local areas and registered users when a child is reported missing.",
  },
  {
    icon: "🤝",
    title: "Contact Bridge",
    description:
      "Enables verified two-way communication between finders, parents, and child protection agencies.",
  },
  {
    icon: "🏠",
    title: "Agency & Adoption Integration",
    description:
      "All verified reports are shared with government and private agencies handling child welfare and adoption.",
  },
  {
    icon: "❤️",
    title: "Donation & Support",
    description:
      "Anyone can donate to support rehabilitation, shelter, and emergency assistance for children.",
  },
];

export default About;
