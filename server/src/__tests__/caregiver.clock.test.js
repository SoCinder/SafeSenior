/**
 * Caregiver Clock Tests
 *
 * Tests time-based alert generation for caregivers when seniors miss
 * medication reminders or daily check-ins.
 */

jest.mock("../models/Medication");
jest.mock("../models/Checkin");
jest.mock("../models/Alert");
jest.mock("../models/Connection");

const Medication = require("../models/Medication");
const Checkin = require("../models/Checkin");
const Alert = require("../models/Alert");
const Connection = require("../models/Connection");
const {
  checkMissedMedications,
  checkMissedCheckins,
} = require("../services/clockAlertService");

const SENIOR_ID = "64a1b2c3d4e5f6a7b8c9d0e1";
const CAREGIVER_ID = "64a1b2c3d4e5f6a7b8c9d0e2";

describe("Caregiver Clock Tests", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  // ─────────────────────────────────────────────────────────────
  // Test Suite 1: Missed Medication Reminder
  // ─────────────────────────────────────────────────────────────
  describe("Missed Medication Reminder", () => {
    /**
     * Input:    Senior has a pending medication reminder at 09:00.
     *           Clock is set to 09:30 (reminder time has passed).
     * Expected: Caregiver receives a missed_medication alert.
     */
    test("caregiver receives missed medication alert when senior misses medication reminder", async () => {
      // Arrange: set clock to 09:30 AM
      jest.setSystemTime(new Date("2026-03-17T09:30:00"));

      Medication.find.mockResolvedValue([
        {
          _id: "med001",
          seniorId: SENIOR_ID,
          caregiverId: CAREGIVER_ID,
          name: "Aspirin",
          dailyReminders: [{ time: "09:00", status: "pending", note: "" }],
        },
      ]);

      const mockAlert = {
        _id: "alert001",
        seniorId: SENIOR_ID,
        caregiverId: CAREGIVER_ID,
        type: "missed_medication",
        message: "Aspirin reminder at 09:00 was missed",
        priority: "high",
        isRead: false,
      };
      Alert.create.mockResolvedValue(mockAlert);

      // Act
      const alerts = await checkMissedMedications();

      // Assert: alert created with correct fields including the exact missed time
      const expectedMissedAt = new Date("2026-03-17T09:00:00");
      expect(Alert.create).toHaveBeenCalledWith(
        expect.objectContaining({
          seniorId: SENIOR_ID,
          caregiverId: CAREGIVER_ID,
          type: "missed_medication",
          priority: "high",
          missedAt: expectedMissedAt,
        })
      );
      expect(alerts).toHaveLength(1);
      expect(alerts[0].type).toBe("missed_medication");
      expect(alerts[0].caregiverId).toBe(CAREGIVER_ID);
    });

    /**
     * Input:    Senior has a pending reminder at 09:00.
     *           Clock is set to 08:30 (reminder time has NOT passed).
     * Expected: No alert is created.
     */
    test("no alert is created when medication reminder time has not yet passed", async () => {
      // Arrange: set clock to 08:30 AM (before reminder)
      jest.setSystemTime(new Date("2026-03-17T08:30:00"));

      Medication.find.mockResolvedValue([
        {
          _id: "med001",
          seniorId: SENIOR_ID,
          caregiverId: CAREGIVER_ID,
          name: "Aspirin",
          dailyReminders: [{ time: "09:00", status: "pending", note: "" }],
        },
      ]);

      // Act
      const alerts = await checkMissedMedications();

      // Assert: no alert issued
      expect(Alert.create).not.toHaveBeenCalled();
      expect(alerts).toHaveLength(0);
    });

    /**
     * Input:    Senior has already marked their medication as taken.
     *           Clock is set to 09:30 (past reminder time).
     * Expected: No alert is created because reminder status is "taken".
     */
    test("no alert is created when senior has already taken the medication", async () => {
      jest.setSystemTime(new Date("2026-03-17T09:30:00"));

      Medication.find.mockResolvedValue([
        {
          _id: "med001",
          seniorId: SENIOR_ID,
          caregiverId: CAREGIVER_ID,
          name: "Aspirin",
          dailyReminders: [{ time: "09:00", status: "taken", note: "" }],
        },
      ]);

      // Act
      const alerts = await checkMissedMedications();

      // Assert: medication.find filters by "pending" so no docs returned → no alert
      expect(Alert.create).not.toHaveBeenCalled();
      expect(alerts).toHaveLength(0);
    });
  });

  // ─────────────────────────────────────────────────────────────
  // Test Suite 2: Missed Daily Check-In
  // ─────────────────────────────────────────────────────────────
  describe("Missed Daily Check-In", () => {
    /**
     * Input:    Senior has not submitted a check-in today.
     *           Clock is set to 10:30 AM (past the 10:00 AM deadline).
     * Expected: Caregiver receives a missed_checkin notification.
     */
    test("caregiver receives missed check-in notification when senior misses daily check-in", async () => {
      // Arrange: set clock to 10:30 AM (past deadline)
      jest.setSystemTime(new Date("2026-03-17T10:30:00"));

      Connection.find.mockResolvedValue([
        {
          _id: "conn001",
          seniorId: SENIOR_ID,
          caregiverId: CAREGIVER_ID,
          status: "accepted",
          permissions: { receiveAlerts: true },
        },
      ]);

      // No check-in submitted today
      Checkin.findOne.mockResolvedValue(null);

      const mockAlert = {
        _id: "alert002",
        seniorId: SENIOR_ID,
        caregiverId: CAREGIVER_ID,
        type: "missed_checkin",
        message: "Senior has not submitted their daily check-in",
        priority: "medium",
        isRead: false,
      };
      Alert.create.mockResolvedValue(mockAlert);

      // Act
      const alerts = await checkMissedCheckins();

      // Assert: caregiver notified with missed_checkin alert
      expect(Alert.create).toHaveBeenCalledWith(
        expect.objectContaining({
          seniorId: SENIOR_ID,
          caregiverId: CAREGIVER_ID,
          type: "missed_checkin",
          priority: "medium",
        })
      );
      expect(alerts).toHaveLength(1);
      expect(alerts[0].type).toBe("missed_checkin");
      expect(alerts[0].caregiverId).toBe(CAREGIVER_ID);
    });

    /**
     * Input:    Senior has already submitted a check-in today.
     *           Clock is set to 11:00 AM (past deadline).
     * Expected: No alert is created.
     */
    test("no alert is created when senior has already submitted their daily check-in", async () => {
      jest.setSystemTime(new Date("2026-03-17T11:00:00"));

      Connection.find.mockResolvedValue([
        {
          _id: "conn001",
          seniorId: SENIOR_ID,
          caregiverId: CAREGIVER_ID,
          status: "accepted",
          permissions: { receiveAlerts: true },
        },
      ]);

      // Check-in already submitted
      Checkin.findOne.mockResolvedValue({
        _id: "checkin001",
        seniorId: SENIOR_ID,
        status: "All Good",
        submittedAt: new Date("2026-03-17T08:00:00"),
      });

      // Act
      const alerts = await checkMissedCheckins();

      // Assert: no alert issued
      expect(Alert.create).not.toHaveBeenCalled();
      expect(alerts).toHaveLength(0);
    });

    /**
     * Input:    Senior has not submitted a check-in.
     *           Clock is set to 09:30 AM (before the 10:00 AM deadline).
     * Expected: No alert is created because the deadline has not passed.
     */
    test("no alert is created when the check-in deadline has not passed yet", async () => {
      // Arrange: set clock to 09:30 AM (before deadline)
      jest.setSystemTime(new Date("2026-03-17T09:30:00"));

      Connection.find.mockResolvedValue([
        {
          _id: "conn001",
          seniorId: SENIOR_ID,
          caregiverId: CAREGIVER_ID,
          status: "accepted",
          permissions: { receiveAlerts: true },
        },
      ]);

      Checkin.findOne.mockResolvedValue(null);

      // Act
      const alerts = await checkMissedCheckins();

      // Assert: too early — no alert
      expect(Alert.create).not.toHaveBeenCalled();
      expect(alerts).toHaveLength(0);
    });
  });
});
