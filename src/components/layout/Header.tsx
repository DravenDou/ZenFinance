interface HeaderProps {
  title: string;
  action?: React.ReactNode;
}

export default function Header({ title, action }: HeaderProps) {
  return (
    <header className="flex items-center justify-between mb-6 lg:mb-8">
      <h1 className="text-2xl lg:text-3xl font-bold text-white">{title}</h1>
      <div className="flex items-center gap-3">
        {action}
      </div>
    </header>
  );
}
