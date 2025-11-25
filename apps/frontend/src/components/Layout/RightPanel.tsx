export default function RightPanel() {
  return (
    <aside className="w-72 bg-white border-l border-gray-200 p-4 flex flex-col">
      <h2 className="text-lg font-semibold mb-3">Por hacer 📝</h2>
      <ul className="space-y-2 text-sm">
        <li className="border rounded p-2 hover:bg-gray-50">
          <strong>Entrega Hito 2</strong> <br />
          <span className="text-gray-500">26 oct 23:59</span>
        </li>
        <li className="border rounded p-2 hover:bg-gray-50">
          <strong>Tarea 7 – Video</strong> <br />
          <span className="text-gray-500">31 oct 23:59</span>
        </li>
      </ul>
    </aside>
  );
}
