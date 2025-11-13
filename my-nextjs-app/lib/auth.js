// lib/auth.js
import API from './api';

export async function fetchProfile() {
  try {
    const res = await API.get('/auth/profile');
    return res.data;
  } catch (err) {
    return null;
  }
}
