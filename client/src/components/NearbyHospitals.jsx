import { useEffect, useState } from 'react';
import api from '../services/api.js';
import './NearbyHospitals.css';

export default function NearbyHospitals() {
  const [hospitals, setHospitals] = useState([]);
  const [city, setCity] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api
      .get('/hospitals')
      .then(({ data }) => setHospitals(data))
      .catch(() => setFailed(true));
  }, []);

  const cities = [...new Set(hospitals.map((h) => h.city))].sort();
  const shown = city ? hospitals.filter((h) => h.city === city) : [];

  if (failed) return null;

  return (
    <div className="nh">
      <h3 className="nh-title">Hospitals near you</h3>

      <select className="nh-select" value={city} onChange={(e) => setCity(e.target.value)}>
        <option value="">Select your city</option>
        {cities.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      {shown.map((h) => (
        <div key={h._id} className="nh-card">
          <strong>{h.name}</strong>
          <p className="nh-address">{h.address}</p>
          {h.phone && (
            <a href={`tel:${h.phone}`} className="nh-call">
              Call {h.phone}
            </a>
          )}
        </div>
      ))}
    </div>
  );
}