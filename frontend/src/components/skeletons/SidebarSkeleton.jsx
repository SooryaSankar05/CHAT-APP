// Placeholder rows shown in the contact list while it loads
const SidebarSkeleton = () => (
  <div className="space-y-1 p-2" aria-hidden="true">
    {Array.from({ length: 8 }, (_, idx) => (
      <div key={idx} className="flex items-center gap-3 rounded-xl p-2.5">
        <div className="skeleton size-11 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-4 w-3/5" />
          <div className="skeleton h-3 w-1/4" />
        </div>
      </div>
    ))}
  </div>
);

export default SidebarSkeleton;
