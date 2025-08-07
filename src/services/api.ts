import axios from 'axios';

const api = axios.create({
  baseURL: 'https://dummy-chat-server.tribechat.com/api',
});

export default api; 