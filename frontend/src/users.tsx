
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";

interface User {
  id: string;
  name: string;
  email: string;
}

const GET_USERS = gql`
  query GetUsers {
    users {
      id
      name
      email
    }
  }
`;

export default function Users() {
  const { loading, error, data } = useQuery<{ users: User[] }>(GET_USERS);

  if (loading) return <p>Loading users...</p>;

  if (error) return <p>Error loading users: {error.message}</p>;

  return (
    <section>
      <h2>Users from PostgreSQL</h2>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
          </tr>
        </thead>

        <tbody>
          {data?.users.map((user) => (
            <tr key={user.id}>
              <td>{user.id}</td>
              <td>{user.name}</td>
              <td>{user.email}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
