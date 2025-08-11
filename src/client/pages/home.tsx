import React from 'react';
import { GetServerSideProps, InferGetServerSidePropsType, NextPage } from 'next';

export const getServerSideProps = (async () => {
  // Fetch data from external API
  const res = await fetch('http://localhost:3000/users');
  const users = await res.json()
  // Pass data to the page via props
  return { props: { users } }
}) satisfies GetServerSideProps<{ users: any }>

const Home: NextPage = ({ users }: InferGetServerSidePropsType<typeof getServerSideProps>) => {
  
  return (<>
  <h1>Hello from Aron's Company! - Home</h1>
  {users.map(user => (
    <ul>
        <li>
            {user.profile?.display_name} {user.email} - statuses: {user.profile?.status_emoji_display_info?.map(info => (
                <>
                {info.status_emoji_display_info.emoji_name}
                <img src={info.status_emoji_display_info.display_url} alt={info.status_emoji_display_info.emoji_name}/>
                </>
            ))}
        </li>
    </ul>
  ))}
  </>);
};

export default Home;