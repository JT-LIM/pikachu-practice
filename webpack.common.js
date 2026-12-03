const path = require('path');
const { CleanWebpackPlugin } = require('clean-webpack-plugin');
const CopyPlugin = require('copy-webpack-plugin');
const HtmlWebpackPlugin = require('html-webpack-plugin');
module.exports = {
 entry: './src/resources/js/main.js',
 output: { filename: 'game.[contenthash].js', path: path.resolve(__dirname, 'dist'), publicPath: '' },
 plugins: [new CleanWebpackPlugin(), new CopyPlugin({patterns: [
 {context:'src/', from:'resources/assets/**/*.+(json|png|mp3|wav)'},
 {from:'src/practice.css',to:'practice.css'}
 ]}), new HtmlWebpackPlugin({template:'src/practice.html'})]
};
