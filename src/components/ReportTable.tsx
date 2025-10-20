interface ReportTableProps {
  reports: Report[];
}
import { Report } from "@/types/types";
import { useState, useMemo } from 'react';

export default function ReportTable({ reports }: ReportTableProps) {
  const [searchTerm, setSearchTerm] = useState(''); // state to hold the search term
  const [selectedDate, setSelectedDate] = useState('');
  const defaultDate = new Date().toISOString().slice(0, 10);

  // filter by selectedDate or last 24 hours
  const filtered = reports.filter(r => {
    const ts = new Date(r.timestamp);
    if (selectedDate) {
      const sel = new Date(selectedDate);
      return (
        ts.getFullYear() === sel.getFullYear() &&
        ts.getMonth() === sel.getMonth() &&
        ts.getDate() === sel.getDate()
      );
    }
    const now = new Date();
    return now.getTime() - ts.getTime() <= 24 * 60 * 60 * 1000;
  });

  const sorted = [...filtered].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  // useMemo to memoize the sorted reports and filter them based on the searchTerm
  const displayed = useMemo(() => {

    const term = searchTerm.toLowerCase();
    return sorted.filter(report => {
      const city = report.location?.city ?? '';
      const region = report.location?.region ?? '';
      const postCode = report.location?.postCode ?? '';

      const cityLower = city.toLowerCase();
      const regionLower = region.toLowerCase();
      const postCodeLower = postCode.toLowerCase();

      return (
        cityLower.includes(term) ||
        regionLower.includes(term) ||
        postCodeLower.includes(term)
      );
    });
  }, [sorted, searchTerm]);


  const reportCount = displayed.length;
  const totalCount = sorted.length;
  // set the badge class based on the number of reports
  const badgeClass = reportCount === 0
    ? 'bg-gray-200 text-gray-800'
    : reportCount < 5
      ? 'bg-green-100 text-green-800'
      : reportCount < 10
        ? 'bg-yellow-100 text-yellow-800'
        : 'bg-red-100 text-red-800';

  // Return the JSX for the ReportTable component
  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Reports by Location</h2>
        <div className="flex items-center space-x-2">
          <div
            className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${badgeClass}`}
            title={`Showing ${reportCount} of ${totalCount} reports`}>
            {reportCount}
          </div>
          <span className="text-gray-600 text-xs">reports found</span>
        </div>
      </div>

      {/* time filter */}
      <div className="mb-4 flex items-center space-x-4">
        <div className="inline-flex border border-gray-600 rounded-md overflow-hidden">
          <button
            onClick={() => setSelectedDate('')}
            className={`cursor-pointer px-3 py-1 text-sm ${!selectedDate ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
          >
            Last 24h
          </button>
          <button
            onClick={() => setSelectedDate(defaultDate)}
            className={`cursor-pointer px-3 py-1 text-sm ${selectedDate ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
          >
            Custom Date
          </button>
        </div>
        {selectedDate && (
          <div className="relative inline-block">
            <input
              type="date"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              className="px-2 py-1 pr-8 border border-gray-600 rounded bg-transparent text-gray-100 appearance-none focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-4 h-4 absolute right-2 top-1/2 transform -translate-y-1/2 text-white pointer-events-none"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zM18 9H2v7a2 2 0 002 2h12a2 2 0 002-2V9zm-2 2v5H4v-5h12z"
                clipRule="evenodd"
              />
            </svg>
          </div>
        )}
      </div>

      {/* search box */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search city, region or post code..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full max-w-sm px-3 py-2 border border-gray-600 rounded text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {sorted.length > 0 ? (
        <div className="overflow-x-auto">
          <div className="inline-block min-w-full align-middle">
            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
              <table className="min-w-full border border-gray-600 text-sm">
                <thead className="sticky top-0">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-200 uppercase tracking-wider border-b border-gray-600">Time</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-200 uppercase tracking-wider border-b border-gray-600">Location</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-200 uppercase tracking-wider border-b border-gray-600">Post Code</th>
                  </tr>
                </thead>
                <tbody>
                  {displayed.map((report, idx) => (
                    <tr key={idx} className="cursor-pointer">
                      <td className="px-6 py-4 whitespace-nowrap text-gray-100 border-b border-gray-600">

                        {(() => {
                          const now = new Date();
                          const ts = new Date(report.timestamp);

                          const diff = now.getTime() - ts.getTime();

                          let rel;
                          if (diff < 60000) rel = 'Just now';
                          else if (diff < 3600000) rel = `${Math.floor(diff/60000)}m ago`;
                          else rel = `${Math.floor(diff/3600000)}h ago`;

                          return (
                            <time title={ts.toLocaleString('en-GB', { hour12: false })}>
                              {rel}
                            </time>
                          );
                        })()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-100 border-b border-gray-600">
                        {report.location.city}, {report.location.region}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-100 border-b border-gray-600">
                        {report.location.postCode}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm text-gray-500">No reports in the last 24 hours</p>
      )}
    </div>
  );
}