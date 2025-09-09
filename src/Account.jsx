import React from 'react';

const Account = () => {
  const mockUser = {
    name: "Jane Doe",
    email: "jane.doe@example.com",
    posts: 12,
    social: {
      twitter: "@janedoe_marine",
      instagram: "janedoe_ocean",
    },
  };

  return (
    <div className="p-4 md:p-8">
      <h2 className="text-2xl font-bold mb-4 text-center text-blue-600 dark:text-blue-400">My Account</h2>
      <section className="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-2xl shadow-xl space-y-4">
        <div className="flex items-center space-x-4">
          <div className="w-20 h-20 rounded-full bg-gray-300 dark:bg-gray-700 flex-shrink-0 flex items-center justify-center text-4xl">
            👤
          </div>
          <div>
            <h3 className="text-xl font-semibold">{mockUser.name}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">{mockUser.email}</p>
          </div>
        </div>
        
        <div>
          <h4 className="font-semibold text-lg">My Posts</h4>
          <p className="text-3xl font-bold mt-1 text-blue-600 dark:text-blue-400">{mockUser.posts}</p>
        </div>
        
        <div className="space-y-2">
          <h4 className="font-semibold text-lg">Associated Social Media</h4>
          {mockUser.social.twitter && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Twitter: <span className="font-medium text-blue-500">{mockUser.social.twitter}</span>
            </p>
          )}
          {mockUser.social.instagram && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Instagram: <span className="font-medium text-purple-500">{mockUser.social.instagram}</span>
            </p>
          )}
        </div>
      </section>
    </div>
  );
};

export default Account;