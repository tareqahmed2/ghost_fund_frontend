'use client';

import { useEffect, useState } from 'react';
import { fetchAllUsers, fetchUserDetails } from '../lib/api';

export default function Dashboard() {
  const [users, setUsers] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [details, setDetails] = useState<any>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  function getBDNow() {
    return new Date(
      new Date().toLocaleString('en-US', { timeZone: 'Asia/Dhaka' })
    );
  }

  function getBDWeekRange(nowBd = getBDNow()) {
    const thursday = 4; // Fri-Thu week, end = Thu
    const day = nowBd.getDay();
    const deltaToThursday = (thursday - day + 7) % 7;

    const weekEnd = new Date(nowBd);
    weekEnd.setDate(nowBd.getDate() + deltaToThursday);
    weekEnd.setHours(23, 59, 59, 999);

    const weekStart = new Date(weekEnd);
    weekStart.setDate(weekEnd.getDate() - 6);
    weekStart.setHours(0, 0, 0, 0);

    return { weekStart, weekEnd };
  }

  function getWeekStartForDate(bdDate: Date) {
    return getBDWeekRange(bdDate).weekStart;
  }

  async function loadUsers() {
    setLoadingUsers(true);
    try {
      const data = await fetchAllUsers();
      setUsers(data.list || []);
    } catch (err) {
      console.error(err);
      alert('Failed to fetch users');
    } finally {
      setLoadingUsers(false);
    }
  }

  async function loadUserDetails(phone: string) {
    setLoadingDetails(true);
    try {
      const data = await fetchUserDetails(phone);

      const sorted = [...data.records].sort(
        (a, b) => new Date(b.datetime).getTime() - new Date(a.datetime).getTime()
      );

      const monthMap: Record<string, number> = {};
      const yearMap: Record<string | number, number> = {};

      for (const r of sorted) {
        const dt = new Date(r.datetime);
        const monthKey = dt.toLocaleString('en-BD', {
          month: 'long',
          year: 'numeric',
          timeZone: 'Asia/Dhaka',
        });
        const yearKey = dt.getFullYear();
        const amt = Number(r.amount) || 0;
        monthMap[monthKey] = (monthMap[monthKey] || 0) + amt;
        yearMap[yearKey] = (yearMap[yearKey] || 0) + amt;
      }

      const weeks: any[] = [];
      if (sorted.length > 0) {
        const oldest = sorted[sorted.length - 1];
        const oldestBd = new Date(
          new Date(oldest.datetime).toLocaleString('en-US', {
            timeZone: 'Asia/Dhaka',
          })
        );
        const earliestWeekStart = getWeekStartForDate(oldestBd);
        const { weekEnd: currentWeekEnd } = getBDWeekRange();

        let cursor = new Date(earliestWeekStart);
        cursor.setHours(0, 0, 0, 0);

        const ranges: { start: Date; end: Date }[] = [];
        while (cursor.getTime() <= currentWeekEnd.getTime()) {
          const start = new Date(cursor);
          const end = new Date(start);
          end.setDate(start.getDate() + 6);
          end.setHours(23, 59, 59, 999);
          ranges.push({ start, end });
          cursor.setDate(cursor.getDate() + 7);
          cursor.setHours(0, 0, 0, 0);
        }

        ranges.reverse();

        for (const r of ranges) {
          weeks.push({ start: r.start, end: r.end, records: [], total: 0 });
        }

        for (const r of sorted) {
          const rBd = new Date(
            new Date(r.datetime).toLocaleString('en-US', {
              timeZone: 'Asia/Dhaka',
            })
          );
          const amt = Number(r.amount) || 0;
          for (const w of weeks) {
            if (rBd.getTime() >= w.start.getTime() && rBd.getTime() <= w.end.getTime()) {
              w.records.push({ ...r, _bd: rBd });
              w.total += amt;
              break;
            }
          }
        }
      }

      data.records = sorted;
      data.monthly = monthMap;
      data.yearly = yearMap;
      data.weeks = weeks;

      setDetails(data);
    } catch (err) {
      console.error(err);
      alert('Failed to fetch user details');
    } finally {
      setLoadingDetails(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  function formatWeekLabel(start: Date, end: Date) {
    const opts: Intl.DateTimeFormatOptions = {
      month: 'short',
      day: 'numeric',
      weekday: 'short',
      timeZone: 'Asia/Dhaka',
    };
    return `${start.toLocaleDateString('en-BD', opts)} — ${end.toLocaleDateString(
      'en-BD',
      opts
    )}`;
  }

  return (
    <div className="min-h-screen bg-base-200">
      <main className="max-w-5xl mx-auto p-4 md:p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-base-content">Savings Dashboard</h1>
          <p className="text-sm text-base-content/70">
            Overview of all users and their weekly, monthly, and yearly savings.
          </p>
        </div>

        {/* All users card */}
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <h2 className="card-title text-lg mb-2">All Users</h2>

            {loadingUsers ? (
              <div className="flex justify-center py-4">
                <span className="loading loading-bars loading-lg" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table table-zebra w-full">
                  <thead>
                    <tr className="bg-base-200">
                      <th>Name</th>
                      <th>Phone</th>
                      <th>Entries</th>
                      <th>Total Saved</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.length === 0 ? (
                      <tr>
                        <td className="text-center" colSpan={5}>
                          No users found
                        </td>
                      </tr>
                    ) : (
                      users.map((u: any) => (
                        <tr key={u.phone}>
                          <td>{u.name}</td>
                          <td>{u.phone}</td>
                          <td>{u.count}</td>
                          <td>৳{u.totalAmount}</td>
                          <td>
                            <button
                              onClick={() => loadUserDetails(u.phone)}
                              className="btn btn-sm btn-primary"
                              disabled={loadingDetails}
                            >
                              {loadingDetails ? (
                                <>
                                  <span className="loading loading-spinner loading-xs mr-1" />
                                  Loading...
                                </>
                              ) : (
                                'View'
                              )}
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Details section */}
        {details && (
          <div className="card bg-base-100 shadow-xl mt-8">
            <div className="card-body">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-4">
                <h2 className="card-title text-xl">
                  {details.name} ({details.phone}) — Savings Summary
                </h2>
                <button
                  onClick={() => setDetails(null)}
                  className="btn btn-sm btn-ghost"
                >
                  Back to all users
                </button>
              </div>

              {/* Weekly savings */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-1">🔁 Weekly Savings</h3>
                <p className="text-sm text-base-content/70 mb-2">
                  Showing every week (each Fri → Thu), latest first:
                </p>

                {details.weeks.length === 0 ? (
                  <div className="text-base-content/60 text-sm">
                    No weekly data available
                  </div>
                ) : (
                  details.weeks.map((w: any, idx: number) => (
                    <div key={idx} className="mb-4 border border-base-300 rounded-lg">
                      <div className="flex items-center justify-between px-3 py-2 border-b border-base-300 bg-base-200">
                        <div className="font-medium">
                          {formatWeekLabel(w.start, w.end)}
                        </div>
                        <div className="text-sm">
                          Week total:{' '}
                          <span className="font-semibold">
                            ৳{Number(w.total || 0).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="table w-full">
                          <thead>
                            <tr>
                              <th>Day</th>
                              <th>Date &amp; Time (BD)</th>
                              <th>Amount</th>
                              <th>How Saved</th>
                            </tr>
                          </thead>
                          <tbody>
                            {w.records.length === 0 ? (
                              <tr>
                                <td
                                  className="text-center text-base-content/60"
                                  colSpan={4}
                                >
                                  No records for this week
                                </td>
                              </tr>
                            ) : (
                              w.records.map((r: any, i: number) => (
                                <tr key={i}>
                                  <td>
                                    {r._bd.toLocaleDateString('en-BD', {
                                      weekday: 'long',
                                      timeZone: 'Asia/Dhaka',
                                    })}
                                  </td>
                                  <td>
                                    {r._bd.toLocaleString('en-BD', {
                                      timeZone: 'Asia/Dhaka',
                                    })}
                                  </td>
                                  <td>৳{r.amount}</td>
                                  <td>{r.howSaved || '-'}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Monthly savings */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-2">🗓 Monthly Savings</h3>
                <ul className="list-disc pl-6 space-y-1 text-sm">
                  {Object.keys(details.monthly).length === 0 ? (
                    <li className="text-base-content/60">
                      No monthly data available
                    </li>
                  ) : (
                    Object.entries(details.monthly)
                      .sort(
                        (a, b) =>
                          new Date(b[0] as string).getTime() -
                          new Date(a[0] as string).getTime()
                      )
                      .map(([month, total]: [string, any]) => (
                        <li key={month}>
                          <span className="font-medium">{month}:</span>{' '}
                          ৳{Number(total).toLocaleString()}
                        </li>
                      ))
                  )}
                </ul>
              </div>

              {/* Yearly savings */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-2">📆 Yearly Savings</h3>
                <ul className="list-disc pl-6 space-y-1 text-sm">
                  {Object.keys(details.yearly).length === 0 ? (
                    <li className="text-base-content/60">
                      No yearly data available
                    </li>
                  ) : (
                    Object.entries(details.yearly)
                      .sort(
                        (a, b) =>
                          Number(b[0] as string) - Number(a[0] as string)
                      )
                      .map(([year, total]: [string | number, any]) => (
                        <li key={year}>
                          <span className="font-medium">{year}:</span>{' '}
                          ৳{Number(total).toLocaleString()}
                        </li>
                      ))
                  )}
                </ul>
              </div>

              {/* Recent records */}
              <div>
                <h3 className="text-lg font-semibold mb-2">Recent Records</h3>
                <div className="overflow-x-auto">
                  <table className="table w-full">
                    <thead>
                      <tr>
                        <th>Date &amp; Time (BD)</th>
                        <th>Amount</th>
                        <th>How Saved</th>
                      </tr>
                    </thead>
                    <tbody>
                      {details.records.length === 0 ? (
                        <tr>
                          <td className="text-center" colSpan={3}>
                            No records
                          </td>
                        </tr>
                      ) : (
                        details.records.map((r: any, i: number) => (
                          <tr key={i}>
                            <td>
                              {new Date(r.datetime).toLocaleString('en-BD', {
                                timeZone: 'Asia/Dhaka',
                              })}
                            </td>
                            <td>৳{r.amount}</td>
                            <td>{r.howSaved || '-'}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
