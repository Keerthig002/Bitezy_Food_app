package com.foodie.service;

import com.foodie.dto.Dtos.*;
import com.foodie.dto.Mapper;
import com.foodie.entity.Address;
import com.foodie.exception.ApiException;
import com.foodie.repository.AddressRepository;
import com.foodie.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AccountService {
  private final AddressRepository addresses;
  private final UserRepository users;

  public List<AddressDto> list(Long uid) { return addresses.findByUserIdOrderByDefaultAddressDescIdDesc(uid).stream().map(Mapper::address).toList(); }

  @Transactional
  public AddressDto create(Long uid, AddressReq r) {
    Address a = new Address();
    a.setUser(users.getReferenceById(uid));
    apply(a, r);
    boolean first = addresses.findByUserIdOrderByDefaultAddressDescIdDesc(uid).isEmpty();
    a = addresses.save(a);
    if (first || Boolean.TRUE.equals(r.makeDefault())) setDefault(uid, a.getId());
    return Mapper.address(addresses.findById(a.getId()).orElseThrow());
  }

  @Transactional
  public AddressDto update(Long uid, Long id, AddressReq r) {
    Address a = mine(uid, id);
    apply(a, r);
    if (Boolean.TRUE.equals(r.makeDefault())) setDefault(uid, id);
    return Mapper.address(a);
  }

  @Transactional
  public void delete(Long uid, Long id) {
    Address a = mine(uid, id);
    boolean wasDefault = a.isDefaultAddress();
    addresses.delete(a);
    if (wasDefault) addresses.findByUserIdOrderByDefaultAddressDescIdDesc(uid).stream().filter(x -> !x.getId().equals(id)).findFirst()
        .ifPresent(x -> x.setDefaultAddress(true));
  }

  @Transactional
  public void setDefault(Long uid, Long id) {
    mine(uid, id);
    addresses.findByUserIdOrderByDefaultAddressDescIdDesc(uid).forEach(x -> x.setDefaultAddress(x.getId().equals(id)));
  }

  private Address mine(Long uid, Long id) {
    return addresses.findByIdAndUserId(id, uid).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Address not found"));
  }

  private void apply(Address a, AddressReq r) {
    a.setLabel(r.label()); a.setLine1(r.line1().trim()); a.setLine2(r.line2()); a.setCity(r.city().trim());
    a.setPincode(r.pincode().trim()); a.setLat(r.lat()); a.setLng(r.lng());
  }
}
