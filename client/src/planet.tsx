import { useState } from "react";
import "./Planet.css";
import axios from "axios";
import type {PlanetApiResponse } from "./types";
import img from "./assets/92.jpg"
//import AstroOutput from "./AstroOutput";

const AstrologyForm = () => {

  const locations = [
  { name: "Select", lat: "", lon: "", tz: 5.5 },
  { name: "Mumbai", lat: 19.0760, lon: 72.8777, tz: 5.5 },
  { name: "Delhi", lat: 28.7041, lon: 77.1025, tz: 5.5 },
  { name: "Bengaluru", lat: 12.9716, lon: 77.5946, tz: 5.5 },
  { name: "Chennai", lat: 13.0827, lon: 80.2707, tz: 5.5 },
  { name: "Kolkata", lat: 22.5726, lon: 88.3639, tz: 5.5 },
  { name: "Hyderabad", lat: 17.3850, lon: 78.4867, tz: 5.5 },
  { name: "Ahmedabad", lat: 23.0225, lon: 72.5714, tz: 5.5 },
  { name: "Indore", lat: 22.703166849171957, lon: 75.86149398774936, tz: 5.5 }
  ];

  const [output, setOutput] = useState(null);
  const [formData, setFormData] = useState({
    year: "",
    month: "",
    date: "",
    hours: "",
    minutes: "",
    seconds: "",
    latitude: "",
    longitude: "",
    timezone: 5.5,
    observation_point: "",
    ayanamsha: "",
    config: "",
    location: ""
  });

  const handleChange = (e:any) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleLocationChange = (e:any) => {
    const selected = locations.find((loc) => loc.name === e.target.value);

    setFormData({
      ...formData,
      location: selected?.name ? selected?.name : '',
      latitude: selected?.lat.toString() ? selected?.lat.toString() : '',
      longitude: selected?.lon.toString() ? selected?.lon.toString() : '',
      timezone: selected?.tz ? selected?.tz : 0
    });
  };

  const handleSubmit = async (e:any) => {
    e.preventDefault();

        const payload = {
            year: Number(formData.year),
            month: Number(formData.month),
            date: Number(formData.date),
            hours: Number(formData.hours),
            minutes: Number(formData.minutes),
            seconds: Number(formData.seconds),
            latitude: Number(formData.latitude),
            longitude: Number(formData.longitude),
            timezone: Number(formData.timezone) || 5.5,
            settings: {
            observation_point: formData.observation_point || "topocentric",
            ayanamsha: formData.ayanamsha || "lahiri"
            }
        };
        const res = await axios.post<PlanetApiResponse>("/api/planet", {
            payload
        });

        console.log("=======>",res)

    };





  return (
    <div className="form-container">
      <h2 className="form-title">Astrology Request Form</h2>
      <img src={img}/>

      <form onSubmit={handleSubmit} className="grid-form">

  <div className="form-row">
  <div className="form-group">
    <label>Date</label>
    <input
      type="date"
      name="dateInput"
      onChange={(e) => {
        const d = new Date(e.target.value);
        setFormData({
          ...formData,
          year: d.getFullYear().toString(),
          month: (d.getMonth() + 1).toString(),
          date: d.getDate().toString()
        });
      }}
      required
    />
  </div>

  <div className="form-group">
    <label>Time</label>
    <input
      type="time"
      name="timeInput"
      step="1" // enables seconds
      onChange={(e) => {
        const [h, m, s] = e.target.value.split(":");
        setFormData({
          ...formData,
          hours: h.toString(),
          minutes: m.toString(),
          seconds: s.toString()
        });
      }}
      required
    />
  </div>
</div>



        {/* Row 3 - Location Auto Fill */}
        <div className="form-row">
          <div className="form-group">
            <label>Select Location (Auto Fill)</label>
            <select name="location" value={formData.location} onChange={handleLocationChange}>
              {locations.map((loc) => (
                <option key={loc.name} value={loc.name}>{loc.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Latitude</label>
            <input type="number" name="latitude" value={formData.latitude} readOnly />
          </div>

          <div className="form-group">
            <label>Longitude</label>
            <input type="number" name="longitude" value={formData.longitude} readOnly />
          </div>
        </div>

        {/* Row 4 */}
        <div className="form-row">
          <div className="form-group">
            <label>Timezone</label>
            <input type="number" name="timezone" value={formData.timezone} readOnly />
          </div>

          <div className="form-group">
            <label>Observation Point</label>
            <select name="observation_point" value={formData.observation_point} onChange={handleChange}>
              <option value="">Select</option>
              <option value="topocentric">Topocentric</option>
              <option value="geocentric">Geocentric</option>
            </select>
          </div>

          <div className="form-group">
            <label>Ayanamsha</label>
            <select name="ayanamsha" value={formData.ayanamsha} onChange={handleChange}>
              <option value="">Select</option>
              <option value="sayana">Sayana</option>
              <option value="lahiri">Lahiri</option>
            </select>
          </div>
        </div>

        <div className="form-footer">
          <button type="submit" className="submit-btn">Submit</button>
        </div>

      </form>

      {/*<AstroOutput data={output} />*/}

    </div>
  );
}

export default AstrologyForm;
