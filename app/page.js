const names = ['IAGO', 'LEIDIANE', 'JOAQUIM', 'RAVENA'];

export default function Home() {
  return (
    <ul>
      {names.map(name => (
        <li key={name}>{name}</li>
      ))}
    </ul>
  );
}
