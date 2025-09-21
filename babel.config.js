// babel.config.js (root)
module.exports = function (api) {   //Export a function that babel calls
  api.cache(true);                  //cache the config for faster rebuilds
  return {
    presets: ['babel-preset-expo'], //Expo preset (includes React native)
    plugins: ['expo-router/babel']
  };
};
