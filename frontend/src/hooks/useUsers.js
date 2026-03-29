import useUserStore from '../store/useUserStore';

export const useUsers = () => {
  const store = useUserStore();
  return store;
};

export default useUsers;
