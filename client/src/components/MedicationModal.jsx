import { useState, useEffect } from "react";
import "./MedicationModal.css";

export default function MedicationModal({
  isOpen,
  connections,
  onClose,
  onSubmit,
  medication,
}) {
  const [formData, setFormData] = useState({
    seniorId: "",
    name: "",
    dose: "",
    date: "",
    endDate: "",
    instructions: "",
    dailyReminders: [{ time: "" }],
  });

  useEffect(() => {
    if (isOpen) {
      if (medication) {
        setFormData({
          seniorId: medication.seniorId?._id || medication.seniorId || "",
          name: medication.name || "",
          dose: medication.dose || "",
          date: medication.date ? medication.date.split("T")[0] : "",
          endDate: medication.endDate ? medication.endDate.split("T")[0] : "",
          instructions: medication.instructions || "",
          dailyReminders:
            medication.dailyReminders?.length
              ? medication.dailyReminders.map((r) => ({ time: r.time }))
              : [{ time: "" }],
        });
      } else {
        setFormData({
          seniorId: "",
          name: "",
          dose: "",
          date: "",
          endDate: "",
          instructions: "",
          dailyReminders: [{ time: "" }],
        });
      }
    }
  }, [isOpen, medication]);

  if (!isOpen) return null;

  const change = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const changeTime = (index, value) => {
    const list = [...formData.dailyReminders];
    list[index].time = value;

    setFormData({
      ...formData,
      dailyReminders: list,
    });
  };

  const addTime = () => {
    setFormData({
      ...formData,
      dailyReminders: [...formData.dailyReminders, { time: "" }],
    });
  };

  const removeTime = (index) => {
    const list = formData.dailyReminders.filter((_, i) => i !== index);

    setFormData({
      ...formData,
      dailyReminders: list.length ? list : [{ time: "" }],
    });
  };

  const submit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-top">
          <h2>{medication ? "Edit Medication" : "Add Medication"}</h2>
          <button className="close" onClick={onClose}>
            x
          </button>
        </div>

        <form className="form" onSubmit={submit}>
          <label>Senior</label>
          <select
            name="seniorId"
            value={formData.seniorId}
            onChange={change}
            required
          >
            <option value="">Select senior</option>
            {connections.map((c) => (
              <option key={c._id} value={c.seniorId._id}>
                {c.seniorId.fullName}
              </option>
            ))}
          </select>

          <label>Name</label>
          <input name="name" value={formData.name} onChange={change} required />

          <label>Dose</label>
          <input name="dose" value={formData.dose} onChange={change} required />

          <label>Date</label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={change}
            required
          />

          <label>End Date</label>
          <input
            type="date"
            name="endDate"
            value={formData.endDate}
            onChange={change}
            required
          />

          <label>Instructions</label>
          <textarea
            name="instructions"
            value={formData.instructions}
            onChange={change}
            required
          />

          <label>Reminder Times</label>
          {formData.dailyReminders.map((r, i) => (
            <div key={i} className="time">
              <input
                type="time"
                value={r.time}
                onChange={(e) => changeTime(i, e.target.value)}
                required
              />
              <button
                type="button"
                className="small-btn"
                onClick={() => removeTime(i)}
              >
                Remove
              </button>
            </div>
          ))}

          <button type="button" className="btn" onClick={addTime}>
            Add Time
          </button>

          <div className="buttons">
            <button type="button" className="btn2" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn">
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
