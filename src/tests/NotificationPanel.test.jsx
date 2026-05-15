import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import NotificationPanel from "../components/NotificationPanel";
import { getNotifications, markNotificationRead } from "../api/client";

jest.mock("../api/client", () => ({
  getNotifications: jest.fn(),
  markNotificationRead: jest.fn(),
}));

describe("NotificationPanel component", () => {
  const user = { id: 1 };
  let notifications;

  beforeEach(() => {
    notifications = [
      {
        id: 1,
        type: "ATS_COMPLETE",
        message: "ATS score is ready",
        read: false,
        createdAt: "2026-05-14T10:00:00.000Z",
      },
      {
        id: 2,
        type: "EXPORT_READY",
        message: "Your export is ready",
        read: false,
        createdAt: "2026-05-14T11:00:00.000Z",
      },
    ];

    getNotifications.mockImplementation(() => Promise.resolve([...notifications]));
    markNotificationRead.mockImplementation(async (id) => {
      notifications = notifications.map((item) => (
        item.id === id ? { ...item, read: true } : item
      ));
    });
  });

  test("renders notifications", async () => {
    render(<NotificationPanel user={user} onUpdated={jest.fn()} />);

    expect(await screen.findByText("ATS score is ready")).toBeInTheDocument();
    expect(screen.getByText("Your export is ready")).toBeInTheDocument();
  });

  test("marks notification as read", async () => {
    const userEventInstance = userEvent.setup();

    render(<NotificationPanel user={user} onUpdated={jest.fn()} />);

    const firstNotification = await screen.findByText("ATS score is ready");
    await userEventInstance.click(firstNotification);

    await waitFor(() => expect(markNotificationRead).toHaveBeenCalledWith(1));
    await waitFor(() => expect(screen.getByText("1 unread")).toBeInTheDocument());
  });

  test("displays unread count", async () => {
    render(<NotificationPanel user={user} onUpdated={jest.fn()} />);

    expect(await screen.findByText("2 unread")).toBeInTheDocument();
  });
});
